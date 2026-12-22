begin;
create table wanted_mainnet.point_claims (
 owner_id text not null references wanted_mainnet.profiles(owner_id),
 task text not null check(task in ('buyer','provider','land','rent','sale','vehicle','electronics')),
 points smallint not null check(points>0),
 claimed_at timestamptz not null default now(),
 primary key(owner_id,task)
);
alter table wanted_mainnet.point_claims enable row level security;
revoke all on wanted_mainnet.point_claims from public,anon,authenticated,service_role;

create function public.wanted_mainnet_points(subject text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 job text;
 available text[] := array['buyer'];
 result jsonb;
begin
 select profession into job from wanted_mainnet.profiles where owner_id=subject;
 if not found then raise insufficient_privilege; end if;
 if trim(job)<>'' then available:=array_append(available,'provider'); end if;
 available:=available || array(select distinct category::text from wanted_mainnet.listings where owner_id=subject and status='published');
 if payload->>'action'='claim' then
   if not coalesce(payload->>'task'=any(available),false) then raise insufficient_privilege; end if;
   insert into wanted_mainnet.point_claims(owner_id,task,points)
    values(subject,payload->>'task',case payload->>'task' when 'buyer' then 5 when 'provider' then 10 else 3 end)
    on conflict do nothing;
 elsif payload->>'action' is distinct from 'points' then raise insufficient_privilege;
 end if;
 select jsonb_build_object('balance',coalesce(sum(c.points),0),'tasks',jsonb_agg(jsonb_build_object(
 'key',t.k,'ready',t.k=any(available),'points',coalesce(c.points,t.p),'claimed',c.claimed_at) order by t.n))
 into result from (values ('buyer',5,1),('provider',10,2),('land',3,3),('sale',3,4),('rent',3,5),('vehicle',3,6),('electronics',3,7)) t(k,p,n)
 left join wanted_mainnet.point_claims c on c.owner_id=subject and c.task=t.k;
 return result;
end $$;
revoke all on function public.wanted_mainnet_points(text,jsonb) from public,anon,authenticated;
grant execute on function public.wanted_mainnet_points(text,jsonb) to service_role;
commit;
