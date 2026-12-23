begin;
alter table wanted_mainnet.photos add column jpeg bytea check(octet_length(jpeg) between 4 and 120000);
do $migration$
declare src text:=pg_get_functiondef('public.wanted_mainnet_market(text,jsonb)'::regprocedure);
begin
 if strpos(src,'town,terms);')=0 or strpos(src,'owner_id=subject as mine from wanted_mainnet.listings')=0 or strpos(src,'elsif op=''swap'' then')=0 then raise exception 'Unexpected market version'; end if;
 src:=replace(src,'town,terms);',$code$town,terms) returning id into target;
 elsif op='photos' then
  perform 1 from wanted_mainnet.listings where id=target and owner_id=subject and status='published' for update;
  if not found then raise insufficient_privilege; end if;
 elsif op='gallery' then
  return (select coalesce(jsonb_agg(replace(encode(p.jpeg,'base64'),chr(10),'') order by p.slot),'[]'::jsonb)
   from wanted_mainnet.photos p join wanted_mainnet.listings l on l.id=p.listing_id
   where l.id=target and l.status='published' and p.jpeg is not null);$code$);
 src:=replace(src,'elsif op=''swap'' then',$code$delete from wanted_mainnet.photos where listing_id=target;
 elsif op='swap' then$code$);
 src:=replace(src,'owner_id=subject as mine from wanted_mainnet.listings','exists(select 1 from wanted_mainnet.photos p where p.listing_id=listings.id and p.jpeg is not null) as has_photos,owner_id=subject as mine from wanted_mainnet.listings');
 if strpos(src,'return jsonb_build_object(')=0 then raise exception 'Missing return'; end if;
 src:=replace(src,'return jsonb_build_object(',$code$if op in ('publish','photos') and payload ? 'images' then
  if jsonb_typeof(payload->'images')<>'array' or jsonb_array_length(payload->'images')>3 then raise invalid_parameter_value; end if;
  delete from wanted_mainnet.photos where listing_id=target;
  insert into wanted_mainnet.photos(listing_id,slot,jpeg)
  select target,n::smallint,decode(v,'base64') from jsonb_array_elements_text(payload->'images') with ordinality a(v,n);
 end if;
 return jsonb_build_object($code$);
 execute src;
end $migration$;
commit;
