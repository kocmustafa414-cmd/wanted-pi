begin;
create table wanted_mainnet.moderators(
 owner_id text primary key references wanted_mainnet.profiles(owner_id)
);
create table wanted_mainnet.report_events(
 report_id uuid references wanted_mainnet.reports(id),
 actor text not null references wanted_mainnet.profiles(owner_id),
 state text not null check(state in ('reviewing','resolved','dismissed')),
 changed_at timestamptz not null default now(),
 primary key(report_id,state)
);
alter table wanted_mainnet.moderators enable row level security;
alter table wanted_mainnet.report_events enable row level security;
revoke all on wanted_mainnet.moderators,wanted_mainnet.report_events from public,anon,authenticated,service_role;

create function public.wanted_mainnet_moderation(subject text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 allowed boolean := exists(select from wanted_mainnet.moderators where owner_id=subject);
 op text:=payload->>'action';
 next_state text:=payload->>'state';
 chosen uuid;
begin
 if op='access' then return jsonb_build_object('allowed',allowed); end if;
 if not allowed then raise insufficient_privilege; end if;
 if op='moderate' then
  update wanted_mainnet.reports set status=next_state
  where id=(payload->>'id')::uuid and subject not in (reporter,reported)
   and ((status='open' and next_state='reviewing') or
        (status='reviewing' and next_state in ('resolved','dismissed')))
  returning id into chosen;
  if not found then raise insufficient_privilege; end if;
  insert into wanted_mainnet.report_events(report_id,actor,state) values(chosen,subject,next_state);
 elsif op is distinct from 'queue' then raise insufficient_privilege;
 end if;
 return (select coalesce(jsonb_agg(q order by q.created_at,q.id),'[]'::jsonb) from (
  select id,kind,target_id,reason,details,status,created_at from wanted_mainnet.reports
  where status in ('open','reviewing') and subject not in (reporter,reported)
  order by created_at,id limit 30
 ) q);
end $$;
revoke all on function public.wanted_mainnet_moderation(text,jsonb) from public,anon,authenticated;
grant execute on function public.wanted_mainnet_moderation(text,jsonb) to service_role;
commit;
