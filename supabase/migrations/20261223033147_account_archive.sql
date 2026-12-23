begin;
alter table wanted_mainnet.offers add column if not exists created_at timestamptz;
alter table wanted_mainnet.offers alter column created_at set default now();
create function public.wanted_mainnet_archive(subject text, cursor_time timestamptz, cursor_key text)
returns jsonb language sql stable security definer set search_path='' as $$
with items(k,dt,title,state,amount) as (
 select 'listing:'||id,created_at,title,status,price_pi::text from wanted_mainnet.listings where owner_id=subject
 union all select 'request:'||r.id,r.created_at,r.title,
 case when exists(select 1 from wanted_mainnet.offers a where a.request_id=r.id and a.accepted_at is not null) then 'matched' else 'open' end,null
 from wanted_mainnet.requests r where r.buyer=subject
 union all select (case when o.buyer=subject then 'received:' else 'sent:' end)||o.id,o.created_at,r.title,
 case when o.accepted_at is not null then 'accepted' when exists(select 1 from wanted_mainnet.offers a where a.request_id=o.request_id and a.accepted_at is not null) then 'closed' else 'pending' end,o.amount_pi::text
 from wanted_mainnet.offers o join wanted_mainnet.requests r on r.id=o.request_id where subject in (o.buyer,o.provider)
 union all select 'done:'||t.id,greatest(t.buyer_done,t.provider_done),r.title,'done',o.amount_pi::text
 from wanted_mainnet.threads t join wanted_mainnet.offers o on o.id=t.offer_id join wanted_mainnet.requests r on r.id=o.request_id
 where subject in (t.buyer,t.provider) and t.buyer_done is not null and t.provider_done is not null
 union all select 'points:'||task,claimed_at,task,'claimed',points::text from wanted_mainnet.point_claims where owner_id=subject
 union all select 'order:'||id,coalesce(paid_at,created_at),purpose,
 case when paid_at is not null then 'paid' when payment_id is not null then 'pending' else 'open' end, (units*0.0000001)::text from wanted_mainnet.pi_orders where owner_id=subject
), page as (
 select * from items where cursor_key is null or
 (coalesce(dt,'-infinity'::timestamptz),k)<(coalesce(cursor_time,'-infinity'::timestamptz),cursor_key)
 order by dt desc nulls last,k desc limit 31
)
select coalesce(jsonb_agg(page order by dt desc nulls last,k desc),'[]'::jsonb) from page;
$$;
revoke all on function public.wanted_mainnet_archive(text,timestamptz,text) from public,anon,authenticated;
grant execute on function public.wanted_mainnet_archive(text,timestamptz,text) to service_role;
commit;
