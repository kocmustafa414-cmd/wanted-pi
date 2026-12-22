begin;
alter table wanted_mainnet.listings add column exchange_terms text check(length(trim(exchange_terms)) between 1 and 300);
create or replace function public.wanted_mainnet_market(subject text, payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 op text:=payload->>'action';
 target uuid:=(payload->>'id')::uuid;
 owner_key text;
 swap_thread uuid;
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
 elsif op is distinct from 'browse' then raise invalid_parameter_value;
 end if;
 return jsonb_build_object(
 'requests',coalesce((select jsonb_agg(x) from (select r.id,r.title,r.mode,r.country,r.city,r.buyer=subject as mine from wanted_mainnet.requests r
 where (fm is null or r.mode=fm)
 and (fc is null or r.country=fc)
 and (ft is null or lower(translate(r.city,'İI','ii'))=lower(translate(ft,'İI','ii')))
 and not exists(select 1 from wanted_mainnet.offers o where o.request_id=r.id and (o.accepted_at is not null or o.provider=subject)) order by r.created_at desc limit 100)x),'[]'),
 'offers',coalesce((select jsonb_agg(x) from (select o.id,r.title,o.amount_pi::text as price,o.buyer=subject as mine,o.accepted_at is not null as accepted,
 exists(select 1 from wanted_mainnet.offers a where a.request_id=r.id and a.accepted_at is not null) as closed
 from wanted_mainnet.offers o join wanted_mainnet.requests r on r.id=o.request_id where subject in(o.buyer,o.provider) order by o.id limit 100)x),'[]'),
 'listings',coalesce((select jsonb_agg(x) from (select id,title,description,location,category,country,city,exchange_terms,price_pi::text as price,owner_id=subject as mine from wanted_mainnet.listings where status='published'
 and (coalesce(payload#>>'{filters,swap}','')<>'yes' or exchange_terms is not null)
 and (fc is null or country=fc)
 and (ft is null or lower(translate(city,'İI','ii'))=lower(translate(ft,'İI','ii')))
 and (nullif(payload#>>'{filters,category}','') is null or category=payload#>>'{filters,category}')
 order by created_at desc limit 100)x),'[]'),
 'threads',coalesce((select jsonb_agg(x) from (select t.id,coalesce(l.title,r.title) as title from wanted_mainnet.threads t left join wanted_mainnet.listings l on t.listing_id=l.id left join wanted_mainnet.offers o on o.id=t.offer_id left join wanted_mainnet.requests r on r.id=o.request_id where subject in(t.buyer,t.provider) limit 100)x),'[]'));
end $$;
revoke all on function public.wanted_mainnet_market(text,jsonb) from public,anon,authenticated;
grant execute on function public.wanted_mainnet_market(text,jsonb) to service_role;
commit;
