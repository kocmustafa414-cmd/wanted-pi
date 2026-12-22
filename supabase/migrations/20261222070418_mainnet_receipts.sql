begin;
create table wanted_mainnet.pi_orders (
 id uuid primary key default gen_random_uuid(),
 owner_id text not null references wanted_mainnet.profiles(owner_id),
 purpose text not null check(length(trim(purpose)) between 1 and 100),
 units bigint not null check(units between 1 and 9007199254740991),
 payment_id text unique check(payment_id ~ '^[A-Za-z0-9_-]{1,128}$'),
 txid text unique check(txid ~ '^[0-9a-f]{64}$'),
 created_at timestamptz not null default now(),
 paid_at timestamptz,
 check ((txid is null)=(paid_at is null) and (txid is null or payment_id is not null))
);
alter table wanted_mainnet.pi_orders enable row level security;
revoke all on wanted_mainnet.pi_orders from public,anon,authenticated,service_role;

-- Only trusted server code can issue orders. No client price or product selection.
create function public.wanted_mainnet_receipt(subject text,order_key uuid,payment text,proof text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare item wanted_mainnet.pi_orders;
begin
 select * into item from wanted_mainnet.pi_orders where id=order_key and owner_id=subject for update;
 if not found then raise insufficient_privilege; end if;
 if proof is not null and (payment is null or item.payment_id is null) then raise insufficient_privilege; end if;
 if payment is not null then
  if (item.payment_id is not null and item.payment_id<>payment)
    or (proof is not null and item.txid is not null and item.txid<>proof) then
    raise insufficient_privilege;
  end if;
  update wanted_mainnet.pi_orders set payment_id=payment,txid=coalesce(txid,proof),
   paid_at=case when proof is not null then coalesce(paid_at,now()) else paid_at end
   where id=order_key returning * into item;
 end if;
 return jsonb_build_object('units',item.units,'payment',item.payment_id,'proof',item.txid);
end $$;
revoke all on function public.wanted_mainnet_receipt(text,uuid,text,text) from public,anon,authenticated;
grant execute on function public.wanted_mainnet_receipt(text,uuid,text,text) to service_role;
commit;
