begin;
alter table wanted_mainnet.threads add column buyer_done timestamptz, add column provider_done timestamptz;
create table wanted_mainnet.reviews(
 thread_id uuid not null references wanted_mainnet.threads(id),
 author text not null references wanted_mainnet.profiles(owner_id),
 recipient text not null references wanted_mainnet.profiles(owner_id),
 stars smallint not null check(stars between 1 and 5),
 created_at timestamptz not null default now(),
 primary key(thread_id,author), check(author<>recipient)
);
create index reviews_recipient on wanted_mainnet.reviews(recipient);
create table wanted_mainnet.reports(
 id uuid primary key default gen_random_uuid(),
 reporter text not null references wanted_mainnet.profiles(owner_id),
 reported text not null references wanted_mainnet.profiles(owner_id),
 kind text not null check(kind in ('thread','request','listing','offer')),
 target_id uuid not null,
 reason text not null check(reason in ('fraud','abuse','spam','unsafe','other')),
 details text not null check(length(trim(details)) between 1 and 1000),
 status text not null default 'open' check(status in ('open','reviewing','resolved','dismissed')),
 created_at timestamptz not null default now(),
 check(reporter<>reported)
);
create unique index one_active_report on wanted_mainnet.reports(reporter,kind,target_id) where status in ('open','reviewing');
alter table wanted_mainnet.reviews enable row level security;
alter table wanted_mainnet.reports enable row level security;
revoke all on wanted_mainnet.reviews,wanted_mainnet.reports from public,anon,authenticated,service_role;

-- Only the aggregate is displayed. A report never changes a rating.
create function wanted_mainnet.score(person text) returns jsonb
language sql stable set search_path='' as $$
 select jsonb_build_object('count',count(*),'average',round(avg(stars),1))
 from wanted_mainnet.reviews where recipient=person
$$;
revoke all on function wanted_mainnet.score(text) from public,anon,authenticated,service_role;
create or replace function public.wanted_mainnet_market(subject text, payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 op text:=payload->>'action';
 target uuid:=(payload->>'id')::uuid;
 owner_key text;
 swap_thread uuid;
 context_row wanted_mainnet.threads%rowtype;
 kind_report text:=payload->>'kind';
 terms text:=nullif(trim(payload->>'exchange'),'');
 chosen wanted_mainnet.offers%rowtype;
 kind text:=payload->>'mode';
 region text:=nullif(payload->>'country','');
 town text:=nullif(trim(payload->>'city'),'');
 fm text:=nullif(payload#>>'{filters,mode}','');
 fc text:=nullif(payload#>>'{filters,country}','');
 ft text:=nullif(trim(payload#>>'{filters,city}'),'');
begin
 if not exists (select 1 from wanted_mainnet.profiles where owner_id=subject) then raise insufficient_privilege; end if;
 if op in ('request','publish') then
  if kind='remote' and op='request' then
   region:=null; town:=null;
  elsif kind is distinct from 'local' or region is null or town is null or length(town)>80
    or not (region=any(string_to_array('AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW',' '))) then
   raise invalid_parameter_value;
  end if;
 end if;
 if op='request' then
  insert into wanted_mainnet.requests(buyer,title,mode,country,city) values(subject,trim(payload->>'title'),kind,region,town);
 elsif op='offer' then
  select buyer into owner_key from wanted_mainnet.requests where id=target for update;
  if owner_key is null or owner_key=subject or not exists(select 1 from wanted_mainnet.profiles where owner_id=subject and trim(profession)<>'')
    or exists(select 1 from wanted_mainnet.offers where request_id=target and accepted_at is not null) then raise insufficient_privilege; end if;
  insert into wanted_mainnet.offers(request_id,buyer,provider,amount_pi) values(target,owner_key,subject,(payload->>'price')::numeric);
 elsif op='accept' then
  select * into chosen from wanted_mainnet.offers where id=target and buyer=subject;
  if not found then raise insufficient_privilege; end if;
  perform 1 from wanted_mainnet.requests where id=chosen.request_id for update;
  update wanted_mainnet.offers set accepted_at=now() where id=target and accepted_at is null;
  if found then insert into wanted_mainnet.threads(offer_id,buyer,provider) values(target,subject,chosen.provider); end if;
 elsif op='publish' then
  insert into wanted_mainnet.listings(owner_id,category,title,description,location,price_pi,status,country,city,exchange_terms)
  values(subject,payload->>'category',trim(payload->>'title'),trim(payload->>'description'),town,(payload->>'price')::numeric,'published',region,town,terms);
 elsif op='close' then
  update wanted_mainnet.listings set status='closed' where id=target and owner_id=subject;
  if not found then raise insufficient_privilege; end if;
 elsif op='swap' then
  if nullif(trim(payload->>'proposal'),'') is null or length(payload->>'proposal')>1000 then raise invalid_parameter_value; end if;
  select owner_id into owner_key from wanted_mainnet.listings where id=target and owner_id<>subject and status='published' and exchange_terms is not null for share;
  if not found then raise insufficient_privilege; end if;
  insert into wanted_mainnet.threads(listing_id,buyer,provider) values(target,subject,owner_key)
  on conflict (listing_id,buyer) do nothing;
  select id into strict swap_thread from wanted_mainnet.threads where listing_id=target and buyer=subject;
  insert into wanted_mainnet.messages(thread_id,sender_role,body) values(swap_thread,'buyer','Takas / Swap · '||trim(payload->>'proposal'));
 elsif op='contact' then
  insert into wanted_mainnet.threads(listing_id,buyer,provider)
  select id,subject,owner_id from wanted_mainnet.listings where id=target and owner_id<>subject and status='published' on conflict do nothing;
 elsif op in ('finish','review') then
  select * into context_row from wanted_mainnet.threads t where t.id=target and subject in(t.buyer,t.provider) for update;
  if not found or context_row.offer_id is null or not exists(
   select 1 from wanted_mainnet.offers where id=context_row.offer_id and accepted_at is not null
  ) then raise insufficient_privilege; end if;
  if op='finish' then
   if subject=context_row.buyer then
    update wanted_mainnet.threads set buyer_done=coalesce(buyer_done,now()) where id=target;
   else
    update wanted_mainnet.threads set provider_done=coalesce(provider_done,now()) where id=target;
   end if;
  else
   if context_row.buyer_done is null or context_row.provider_done is null then raise insufficient_privilege; end if;
   if coalesce(payload->>'stars','') !~ '^[1-5]$' then raise invalid_parameter_value; end if;
   insert into wanted_mainnet.reviews(thread_id,author,recipient,stars)
   values(target,subject,case when subject=context_row.buyer then context_row.provider else context_row.buyer end,(payload->>'stars')::smallint);
  end if;
 elsif op='report' then
  case kind_report
   when 'thread' then select case when buyer=subject then provider else buyer end into owner_key from wanted_mainnet.threads where id=target and subject in(buyer,provider);
   when 'offer' then select case when buyer=subject then provider else buyer end into owner_key from wanted_mainnet.offers where id=target and subject in(buyer,provider);
   when 'listing' then select owner_id into owner_key from wanted_mainnet.listings where id=target and status='published';
   when 'request' then select buyer into owner_key from wanted_mainnet.requests where id=target;
   else raise invalid_parameter_value;
  end case;
  if owner_key is null or owner_key=subject then raise insufficient_privilege; end if;
  insert into wanted_mainnet.reports(reporter,reported,kind,target_id,reason,details)
   values(subject,owner_key,kind_report,target,payload->>'reason',trim(payload->>'details'));
 elsif op is distinct from 'browse' then raise invalid_parameter_value;
 end if;
 return jsonb_build_object(
 'requests',coalesce((select jsonb_agg(x) from (select r.id,r.title,wanted_mainnet.score(r.buyer) as score,r.mode,r.country,r.city,r.buyer=subject as mine from wanted_mainnet.requests r
 where (fm is null or r.mode=fm)
 and (fc is null or r.country=fc)
 and (ft is null or lower(translate(r.city,'İI','ii'))=lower(translate(ft,'İI','ii')))
 and not exists(select 1 from wanted_mainnet.offers o where o.request_id=r.id and (o.accepted_at is not null or o.provider=subject)) order by r.created_at desc limit 100)x),'[]'),
 'offers',coalesce((select jsonb_agg(x) from (select o.id,r.title,wanted_mainnet.score(case when o.buyer=subject then o.provider else o.buyer end) as score,o.amount_pi::text as price,o.buyer=subject as mine,o.accepted_at is not null as accepted,
 exists(select 1 from wanted_mainnet.offers a where a.request_id=r.id and a.accepted_at is not null) as closed
 from wanted_mainnet.offers o join wanted_mainnet.requests r on r.id=o.request_id where subject in(o.buyer,o.provider) order by o.id limit 100)x),'[]'),
 'listings',coalesce((select jsonb_agg(x) from (select id,title,wanted_mainnet.score(owner_id) as score,description,location,category,country,city,exchange_terms,price_pi::text as price,owner_id=subject as mine from wanted_mainnet.listings where status='published'
 and (coalesce(payload#>>'{filters,swap}','')<>'yes' or exchange_terms is not null)
 and (fc is null or country=fc)
 and (ft is null or lower(translate(city,'İI','ii'))=lower(translate(ft,'İI','ii')))
 and (nullif(payload#>>'{filters,category}','') is null or category=payload#>>'{filters,category}')
 order by created_at desc limit 100)x),'[]'),
 'threads',coalesce((select jsonb_agg(x) from (select t.id,
  wanted_mainnet.score(case when t.buyer=subject then t.provider else t.buyer end) as score,
  t.offer_id is not null as service,
  (case when subject=t.buyer then t.buyer_done else t.provider_done end) is not null as confirmed,
  (case when subject=t.buyer then t.provider_done else t.buyer_done end) is not null as peer_confirmed,
  (select stars from wanted_mainnet.reviews where thread_id=t.id and author=subject) as rated,
  coalesce(l.title,r.title) as title from wanted_mainnet.threads t left join wanted_mainnet.listings l on t.listing_id=l.id left join wanted_mainnet.offers o on o.id=t.offer_id left join wanted_mainnet.requests r on r.id=o.request_id where subject in(t.buyer,t.provider) limit 100)x),'[]'));
end $$;
revoke all on function public.wanted_mainnet_market(text,jsonb) from public,anon,authenticated;
grant execute on function public.wanted_mainnet_market(text,jsonb) to service_role;
commit;
