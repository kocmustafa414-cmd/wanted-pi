begin;
create index pi_orders_recent on wanted_mainnet.pi_orders(owner_id,created_at desc,id desc);
create function public.wanted_mainnet_history(subject text)
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(row_data order by row_data.created_at desc,row_data.id desc),'[]'::jsonb)
 from (
  select id,purpose,units,created_at,paid_at,
   case when paid_at is not null then 'paid' when payment_id is not null then 'pending' else 'open' end as state
  from wanted_mainnet.pi_orders where owner_id=subject
  order by created_at desc,id desc limit 20
 ) row_data;
$$;
revoke all on function public.wanted_mainnet_history(text) from public,anon,authenticated;
grant execute on function public.wanted_mainnet_history(text) to service_role;
commit;
