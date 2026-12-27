begin;
alter table wanted_mainnet.pi_orders add column quote_used_at timestamptz;
create function public.wanted_mainnet_checkout(subject text,payload jsonb,charge boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 act text:=payload->>'action';
 product text:=payload->>'product';
 item wanted_mainnet.pi_orders;
 result jsonb;
 left_count int;
begin
 perform 1 from wanted_mainnet.profiles where owner_id=subject for update;
 if not found then raise insufficient_privilege; end if;
 select greatest(0,5-count(*)) into left_count from wanted_mainnet.offers where provider=subject;
 if act='order' then
  if charge is not true or product is null or product not in ('listing_publish_v1','quote_v1') then raise insufficient_privilege; end if;
  if (product='quote_v1' and left_count>0) or (product='listing_publish_v1' and
    (select count(*) from wanted_mainnet.listings where owner_id=subject)<5) then raise insufficient_privilege; end if;
  select * into item from wanted_mainnet.pi_orders where owner_id=subject and purpose=product
    and redeemed_listing is null and quote_used_at is null order by paid_at desc nulls last, created_at asc limit 1 for update;
  if not found then
   insert into wanted_mainnet.pi_orders(owner_id,purpose,units) values(subject,product,1000000) returning * into item;
  end if;
  if item.units<>1000000 or item.paid_at is not null then raise insufficient_privilege; end if;
  return jsonb_build_object('order',item.id,'payment',item.payment_id);
 end if;
 if act='offer' and left_count=0 then
  update wanted_mainnet.pi_orders set quote_used_at=now() where id=(
   select id from wanted_mainnet.pi_orders where owner_id=subject and purpose='quote_v1' and units=1000000
   and paid_at is not null and quote_used_at is null order by paid_at limit 1 for update);
  if not found then raise sqlstate 'PT402' using message='quote_credit_required'; end if;
 end if;
 result:=public.wanted_mainnet_market(subject,payload);
 return result||jsonb_build_object('quoteFree',greatest(0,left_count-case when act='offer' then 1 else 0 end),
 'quoteCredit',exists(select from wanted_mainnet.pi_orders where owner_id=subject and purpose='quote_v1' and units=1000000 and paid_at is not null and quote_used_at is null));
end $$;
revoke all on function public.wanted_mainnet_checkout(text,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.wanted_mainnet_checkout(text,jsonb,boolean) to service_role;
commit;
