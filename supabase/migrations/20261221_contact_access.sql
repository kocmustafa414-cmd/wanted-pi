begin;
create table wanted_services.contact_access(
 job_id bigint primary key references wanted_services.records(id),
 consent jsonb not null default '{}',
 revision bigint not null default 0,
 payment_id text unique,
 paid_at timestamptz,
 tx_hash text unique,
 check ((paid_at is null)=(tx_hash is null) and (paid_at is null or payment_id is not null))
);
alter table wanted_services.contact_access enable row level security;
revoke all on wanted_services.contact_access from public,anon,authenticated,service_role;

create function public.wanted_contact_v1(who text, mode text, job bigint, act text, args jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 j wanted_services.records; a wanted_services.contact_access;
 details jsonb; allowed jsonb; active boolean; pid text:=args->>'payment';
begin
 select * into strict j from wanted_services.records where kind='job' and id=job
 and ((mode='buyer' and actor=who) or (mode='provider' and peer=who)) and actor<>peer for update;
 insert into wanted_services.contact_access(job_id) values(job) on conflict do nothing;
 select * into strict a from wanted_services.contact_access where job_id=job for update;
 select jsonb_strip_nulls(jsonb_build_object('email',nullif(trim(data->>'contactEmail'),''),
   'phone',nullif(trim(data->>'contactPhone'),''))) into details
 from wanted_services.records where actor=j.actor and kind='profile' for share;
 details:=coalesce(details,'{}');
 active:=j.data->>'status'='started' and not exists(select from wanted_services.chat_blocks
  where (blocker=j.actor and blocked=j.peer) or (blocker=j.peer and blocked=j.actor));
 if act='consent' and mode='buyer' then
   if not active and (args->>'email'='true' or args->>'phone'='true') then raise exception 'closed'; end if;
   update wanted_services.contact_access set revision=revision+1,consent=jsonb_strip_nulls(jsonb_build_object(
    'email',case when args->>'email'='true' then details->>'email' end,
    'phone',case when args->>'phone'='true' then details->>'phone' end))
   where job_id=job returning * into a;
 elsif act='reserve' and mode='provider' then
   if active is not true or a.consent='{}' or not(details @> a.consent)
      or (args->>'revision') is distinct from a.revision::text or a.paid_at is not null
      or pid is null or pid !~ '^[a-zA-Z0-9_-]{1,128}$'
      or (a.payment_id is not null and a.payment_id<>pid) then raise exception 'unavailable'; end if;
   update wanted_services.contact_access set payment_id=pid where job_id=job returning * into a;
 elsif act in ('settle','cancel') and mode='provider' then
   if pid is null or a.payment_id is distinct from pid then raise exception 'payment mismatch'; end if;
   if act='cancel' and a.paid_at is null then
     update wanted_services.contact_access set payment_id=null where job_id=job returning * into a;
   elsif act='settle' and coalesce(args->>'tx','') ~ '^[a-f0-9]{64}$' and (a.tx_hash is null or a.tx_hash=args->>'tx') then
     update wanted_services.contact_access set paid_at=coalesce(paid_at,now()),tx_hash=args->>'tx' where job_id=job returning * into a;
   else raise exception 'invalid receipt'; end if;
 elsif act is distinct from 'status' then raise exception 'denied'; end if;
 allowed:=case when active and details @> a.consent then a.consent else '{}'::jsonb end;
 return jsonb_build_object('active',active,'revision',a.revision,'paid',a.paid_at is not null,
   'pending',case when mode='provider' and a.paid_at is null then a.payment_id end,
   'email',allowed?'email','phone',allowed?'phone',
   'details',case when mode='buyer' then details when a.paid_at is not null then allowed else '{}'::jsonb end);
end $$;
revoke all on function public.wanted_contact_v1(text,text,bigint,text,jsonb) from public,anon,authenticated;
grant execute on function public.wanted_contact_v1(text,text,bigint,text,jsonb) to service_role;

-- A changed address must not inherit consent even if changed back later.
create function wanted_services.clear_contact_permission() returns trigger language plpgsql
security definer set search_path='' as $$
begin
 if old.kind='profile' and (old.data->>'contactEmail' is distinct from new.data->>'contactEmail'
    or old.data->>'contactPhone' is distinct from new.data->>'contactPhone') then
   update wanted_services.contact_access set consent='{}',revision=revision+1
    where job_id in (select id from wanted_services.records where kind='job' and actor=old.actor) and consent<>'{}';
 end if;
 return new;
end $$;
revoke all on function wanted_services.clear_contact_permission() from public,anon,authenticated;
create trigger clear_contact after update of data on wanted_services.records
 for each row execute function wanted_services.clear_contact_permission();
commit;
