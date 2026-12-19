-- Wanted Testnet only. Original jobs and messages stay in place.
create table wanted_services.chat (
 id bigint primary key default nextval('wanted_services.records_id_seq'),
 offer_id bigint not null references wanted_services.records(id),
 sender text not null, recipient text not null check(sender<>recipient),
 body text not null check(length(body)<=2000),
 photo text check(length(photo)<=240000),
 nonce uuid not null, sent_at timestamptz not null default now(),
 unique(sender,nonce), check(length(btrim(body))>0 or photo is not null)
);
create index chat_thread on wanted_services.chat(offer_id,id desc);
create index chat_recipient on wanted_services.chat(recipient,offer_id,id);
create table wanted_services.chat_seen(
 owner_id text not null, offer_id bigint not null references wanted_services.records(id),
 seen bigint not null, primary key(owner_id,offer_id)
);
create table wanted_services.chat_blocks(
 blocker text not null, blocked text not null, primary key(blocker,blocked)
);
create table wanted_services.chat_reports(
 reporter text not null, offer_id bigint not null references wanted_services.records(id),
 reported text not null, reason text not null check(length(btrim(reason)) between 1 and 500),
 reported_at timestamptz not null default now(), primary key(reporter,offer_id)
);
alter table wanted_services.chat enable row level security;
alter table wanted_services.chat_seen enable row level security;
alter table wanted_services.chat_blocks enable row level security;
alter table wanted_services.chat_reports enable row level security;
revoke all on wanted_services.chat,wanted_services.chat_seen,wanted_services.chat_blocks,wanted_services.chat_reports from public,anon,authenticated;
grant select,insert on wanted_services.chat,wanted_services.chat_reports to service_role;
grant select,insert,delete on wanted_services.chat_blocks to service_role;
grant select,insert,update(seen) on wanted_services.chat_seen to service_role;

create function public.wanted_chat_v1(who text, mode text, args jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare
 o wanted_services.records%rowtype;
 other_id text; action text:=args->>'action'; x bigint:=(args->>'id')::bigint;
 page_before bigint:=coalesce((args->>'before')::bigint,9223372036854775807);
 last_read bigint:=(args->>'seen')::bigint;
 my_block boolean; locked boolean; result jsonb; img text:=args->>'photo';
begin
 if who is null or who !~ '^[a-f0-9]{64}$' or mode is null or mode not in ('buyer','provider') then raise exception 'denied'; end if;
 if action='counts' then
  select jsonb_object_agg(t.offer_id,t.n) into result from (
   select c.offer_id,count(*) n from wanted_services.chat c
   join wanted_services.records r on r.id=c.offer_id and r.kind='offer'
   left join wanted_services.chat_seen s on s.owner_id=who and s.offer_id=c.offer_id
   where c.recipient=who and c.id>coalesce(s.seen,0) and
    ((mode='buyer' and r.peer=who) or (mode='provider' and r.actor=who))
   group by c.offer_id
  ) t;
  return coalesce(result,'{}'::jsonb);
 end if;
 select * into strict o from wanted_services.records where id=x and kind='offer'
  and ((mode='buyer' and peer=who) or (mode='provider' and actor=who)) for share;
 other_id:=case when mode='buyer' then o.actor else o.peer end;
 if other_id is null or other_id=who then raise exception 'denied'; end if;
 if action in ('block','unblock','send') then
  perform pg_advisory_xact_lock(hashtextextended(least(who,other_id)||greatest(who,other_id),0));
 end if;
 if action='block' then insert into wanted_services.chat_blocks values(who,other_id) on conflict do nothing;
 elsif action='unblock' then delete from wanted_services.chat_blocks where blocker=who and blocked=other_id;
 elsif action='report' then
  insert into wanted_services.chat_reports(reporter,offer_id,reported,reason) values(who,x,other_id,btrim(args->>'reason')) on conflict do nothing;
 end if;
 my_block:=exists(select from wanted_services.chat_blocks where blocker=who and blocked=other_id);
 locked:=my_block or exists(select from wanted_services.chat_blocks where blocker=other_id and blocked=who)
  or coalesce(o.data->>'status','') not in ('pending','selected');
 if action='send' then
  if locked or (img is not null and (length(img)>240000 or img not like '/9j/%')) then raise exception 'denied'; end if;
  if not exists(select from wanted_services.chat where sender=who and offer_id=x and nonce=(args->>'nonce')::uuid) then
   if (select count(*) from wanted_services.chat where sender=who and sent_at>now()-interval '1 minute')>=30 then raise exception 'slow down'; end if;
   insert into wanted_services.chat(offer_id,sender,recipient,body,photo,nonce)
    values(x,who,other_id,btrim(coalesce(args->>'body','')),img,(args->>'nonce')::uuid);
  end if;
 elsif action='seen' then
  if not exists(select from wanted_services.chat where offer_id=x and id=last_read and recipient=who) then raise exception 'denied'; end if;
  insert into wanted_services.chat_seen values(who,x,last_read)
   on conflict(owner_id,offer_id) do update set seen=greatest(wanted_services.chat_seen.seen,excluded.seen);
  return '{}'::jsonb;
 elsif action='photo' then
  select jsonb_build_object('photo',photo) into strict result from wanted_services.chat where offer_id=x and id=(args->>'messageId')::bigint and photo is not null;
  return result;
 elsif action is null or action not in ('list','block','unblock','report') then raise exception 'denied';
 end if;
 select jsonb_agg(to_jsonb(m) order by m.id) into result from (
  select * from (
   select id, sender=who mine, body, sent_at stamp, photo is not null image, true modern
    from wanted_services.chat where offer_id=x and id<page_before
   union all
   select m.id,m.actor=who,m.data->>'message',m.created_at,false,false
    from wanted_services.records m join wanted_services.records j on j.id=m.parent
    where m.kind='message' and j.kind='job' and j.data->>'offerId'=x::text
     and j.peer=o.actor and j.actor=o.peer and m.id<page_before
  ) history order by id desc limit 40
 ) m;
 return jsonb_build_object('items',coalesce(result,'[]'::jsonb),'locked',locked,'blocked',my_block,
  'reported',exists(select from wanted_services.chat_reports where reporter=who and offer_id=x));
end $$;
revoke all on function public.wanted_chat_v1(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.wanted_chat_v1(text,text,jsonb) to service_role;

-- Older clients still submit a job ID. Blocks must also cover that path.
create function wanted_services.guard_job_chat() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if exists(select from wanted_services.chat_blocks where
  (blocker=new.actor and blocked=new.peer) or (blocker=new.peer and blocked=new.actor)) then
  raise exception 'denied';
 end if;
 return new;
end $$;
revoke all on function wanted_services.guard_job_chat() from public,anon,authenticated;
grant execute on function wanted_services.guard_job_chat() to service_role;
create trigger guard_job_chat before insert on wanted_services.records for each row
 when (new.kind='message') execute function wanted_services.guard_job_chat();
notify pgrst,'reload schema';
