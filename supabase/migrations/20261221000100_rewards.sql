create schema wanted_rewards;
revoke all on schema wanted_rewards from public,anon,authenticated,service_role;
create table wanted_rewards.tasks(
 actor text not null check(actor ~ '^[a-f0-9]{64}$'),
 task text not null check(task in ('buyer','provider','satilik-arsa','satilik-daire','kiralik-daire','arac-alim-satim','teknoloji-elektronik')),
 points integer generated always as (case task when 'buyer' then 5 when 'provider' then 10 else 3 end) stored,
 completed_at timestamptz not null default now(),
 claimed_at timestamptz,
 primary key(actor,task)
);
alter table wanted_rewards.tasks enable row level security;
revoke all on wanted_rewards.tasks from public,anon,authenticated,service_role;

create function public.wanted_reward_profile(who text,op text,mode text,args jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 result:=public.wanted_profile_v2(who,op,mode,args);
 if mode='buyer' or nullif(trim(args->>'profession'),'') is not null or jsonb_array_length(args->'services')>0 then
  insert into wanted_rewards.tasks(actor,task) values(who,mode) on conflict do nothing;
 end if;
 return result;
end $$;

create function public.wanted_rewards_v1(who text,market_id text,claim_task text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare output jsonb;
begin
 if who is null or who !~ '^[a-f0-9]{64}$' or market_id is null or market_id !~ '^[a-f0-9]{64}$' then raise insufficient_privilege; end if;
 insert into wanted_rewards.tasks(actor,task,completed_at)
 select who,category,min(created_at) from public.market_listings
 where owner_id=market_id and category in ('satilik-arsa','satilik-daire','kiralik-daire','arac-alim-satim','teknoloji-elektronik')
 group by category order by category on conflict do nothing;
 if claim_task is not null then
  update wanted_rewards.tasks set claimed_at=clock_timestamp() where actor=who and task=claim_task and claimed_at is null;
  if not found and not exists(select from wanted_rewards.tasks where actor=who and task=claim_task) then raise insufficient_privilege; end if;
 end if;
 select jsonb_build_object(
 'name',(select data->>'fullName' from wanted_services.records where actor=who and kind='profile'),
 'balance',coalesce(sum(points) filter(where claimed_at is not null),0),
 'tasks',coalesce(jsonb_agg(jsonb_build_object('key',task,'points',points,'completed',completed_at,'claimed',claimed_at) order by completed_at desc),'[]'::jsonb),
 'activity',(select coalesce(jsonb_agg(jsonb_build_object('kind',kind,'at',at_time) order by at_time desc),'[]'::jsonb) from (
 select kind,created_at as at_time from wanted_services.records where actor=who
 union all select 'listing',created_at from public.market_listings where owner_id=market_id
 union all select 'message',created_at from public.market_messages where sender_id=market_id
 union all select 'message',sent_at from wanted_services.chat where sender=who
 union all select 'trade',updated_at from public.market_trades where author_key=market_id
 ) a),
 'favorites',(select count(*) from public.market_favorites where user_id=market_id)
 ) into output from wanted_rewards.tasks where actor=who;
 return output;
end $$;
revoke all on function public.wanted_reward_profile(text,text,text,jsonb),public.wanted_rewards_v1(text,text,text) from public,anon,authenticated;
grant execute on function public.wanted_reward_profile(text,text,text,jsonb),public.wanted_rewards_v1(text,text,text) to service_role;
