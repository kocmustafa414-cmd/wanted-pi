create table wanted_mainnet.credentials (
 owner_id text not null references wanted_mainnet.profiles(owner_id) on delete cascade,
 specialty text not null check(length(specialty) between 1 and 80),
 document bytea not null check(octet_length(document) between 1 and 1100000),
 uploaded_at timestamptz not null default now(),
 primary key(owner_id,specialty)
);
alter table wanted_mainnet.credentials enable row level security;
revoke all on wanted_mainnet.credentials from public,anon,authenticated;
create function public.wanted_credential(subject text, job text, photo text, target uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare branch text;
begin
 if target is not null then
  select split_part(title,' · ',1) into strict branch from wanted_mainnet.requests where id=target;
 else
  branch:=job;
  if photo is not null then
   insert into wanted_mainnet.credentials values(subject,branch,decode(photo,'base64'),now())
   on conflict(owner_id,specialty) do update set document=excluded.document,uploaded_at=now();
  end if;
 end if;
 return jsonb_build_object('branch',branch,'uploaded',exists(select from wanted_mainnet.credentials where owner_id=subject and specialty=branch));
end $$;
create function public.wanted_alerts(subject text)
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(item),'[]'::jsonb) from (
 select jsonb_build_object('kind','offer','id',o.id,'event',o.id,'title',r.title) item
 from wanted_mainnet.offers o join wanted_mainnet.requests r on r.id=o.request_id
 where o.buyer=subject and not exists(select from wanted_mainnet.offers a where a.request_id=r.id and a.accepted_at is not null)
 union all
 select jsonb_build_object('kind','message','id',t.id,'event',m.id,'title',coalesce(l.title,r.title))
 from wanted_mainnet.threads t left join wanted_mainnet.listings l on l.id=t.listing_id
 left join wanted_mainnet.offers o on o.id=t.offer_id left join wanted_mainnet.requests r on r.id=o.request_id
 cross join lateral(select id,sender_role from wanted_mainnet.messages where thread_id=t.id order by created_at desc,id desc limit 1)m
 where subject in(t.buyer,t.provider) and m.sender_role=case when subject=t.buyer then 'provider' else 'buyer' end
 ) alerts
$$;
revoke all on function public.wanted_alerts(text),public.wanted_credential(text,text,text,uuid) from public,anon,authenticated;
grant execute on function public.wanted_alerts(text),public.wanted_credential(text,text,text,uuid) to service_role;
