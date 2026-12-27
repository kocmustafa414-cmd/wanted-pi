begin;
create table wanted_mainnet.mail_codes(
 owner_id text primary key references wanted_mainnet.profiles(owner_id),
 address text not null, digest text not null, sent timestamptz not null default now(),
 attempts int not null default 0, verified boolean not null default false);
alter table wanted_mainnet.mail_codes enable row level security;
revoke all on wanted_mainnet.mail_codes from public,anon,authenticated,service_role;
create function public.wanted_mainnet_mail(subject text,address_in text,digest_in text,issue boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare ok boolean;
begin
 if issue then
  perform pg_advisory_xact_lock(827261);
  if exists(select from wanted_mainnet.mail_codes where (owner_id=subject or address=address_in) and sent>now()-interval '90 seconds') then return false; end if;
  insert into wanted_mainnet.mail_codes values(subject,address_in,digest_in,now(),0,false)
  on conflict(owner_id) do update set address=excluded.address,digest=excluded.digest,sent=now(),attempts=0,verified=false;
  return true;
 end if;
 update wanted_mainnet.mail_codes set attempts=attempts+1,verified=digest=digest_in
 where owner_id=subject and address=address_in and attempts<5 and not verified and sent>now()-interval '10 minutes'
 returning verified into ok;
 return coalesce(ok,false);
end $$;
revoke all on function public.wanted_mainnet_mail(text,text,text,boolean) from public,anon,authenticated;
grant execute on function public.wanted_mainnet_mail(text,text,text,boolean) to service_role;
alter table wanted_mainnet.requests add column shared_phone text;
alter table wanted_mainnet.listings add column shared_phone text;
alter table wanted_mainnet.pi_orders add column redeemed_listing uuid unique references wanted_mainnet.listings(id);
do $migration$
declare src text:=pg_get_functiondef('public.wanted_mainnet_market(text,jsonb)'::regprocedure);
begin
 src:=replace(src,'chosen wanted_mainnet.offers%rowtype;', 'credit uuid; chosen wanted_mainnet.offers%rowtype;');
 src:=replace(src,'if op in (''request'',''publish'') then',$code$if op in ('request','publish') then
  if payload->>'phone' is not null and (payload->>'phone' !~ '^\+[1-9][0-9]{5,14}$' or not exists(
    select from wanted_mainnet.mail_codes where owner_id=subject and verified and sent>now()-interval '30 minutes')) then raise insufficient_privilege; end if;
  if op='publish' then
   perform 1 from wanted_mainnet.profiles where owner_id=subject for update;
   if (select count(*) from wanted_mainnet.listings where owner_id=subject)>=5 then
    select id into credit from wanted_mainnet.pi_orders where owner_id=subject and purpose='listing_publish_v1'
     and paid_at is not null and redeemed_listing is null order by paid_at limit 1 for update;
    if credit is null then raise sqlstate 'PT402' using message='listing_credit_required'; end if;
   end if;
  end if;$code$);
 src:=replace(src,'kind,region,town);',$code$kind,region,town) returning id into target;
 update wanted_mainnet.requests set shared_phone=payload->>'phone' where id=target;$code$);
 src:=replace(src,'town,terms) returning id into target;',$code$town,terms) returning id into target;
 update wanted_mainnet.listings set shared_phone=payload->>'phone' where id=target;
 update wanted_mainnet.pi_orders set redeemed_listing=target where id=credit;$code$);
 src:=replace(src,'o.amount_pi::text as price','case when o.provider=subject then r.shared_phone end as phone,o.amount_pi::text as price');
 src:=replace(src,'exchange_terms,price_pi::text','shared_phone as phone,exchange_terms,price_pi::text');
 src:=replace(src,'set status=''closed''','set shared_phone=null,status=''closed''');
 src:=replace(src,'''requests'',coalesce',$code$'free',greatest(0,5-(select count(*) from wanted_mainnet.listings where owner_id=subject)),
 'credit',exists(select from wanted_mainnet.pi_orders where owner_id=subject and purpose='listing_publish_v1' and paid_at is not null and redeemed_listing is null),
 'requests',coalesce$code$);
 src:=replace(src,'and not exists(select 1 from wanted_mainnet.offers o where o.request_id=r.id',$code$and (nullif(payload->'filters'->>'branch','') is null or split_part(r.title,' · ',1)=payload->'filters'->>'branch')
 and not exists(select 1 from wanted_mainnet.offers o where o.request_id=r.id$code$);
 src:=replace(src,'from wanted_mainnet.listings where status=''published''',$code$from wanted_mainnet.listings where status='published' and (payload->'filters'->>'mine' is distinct from 'yes' or owner_id=subject)$code$);
 if strpos(src,'redeemed_listing=target')=0 or strpos(src,'listing_credit_required')=0 or strpos(src,'requests set shared_phone')=0 or strpos(src,'r.shared_phone')=0 or strpos(src,'shared_phone as phone')=0 then raise exception 'market mismatch'; end if;
 execute src;
end $migration$;
commit;
