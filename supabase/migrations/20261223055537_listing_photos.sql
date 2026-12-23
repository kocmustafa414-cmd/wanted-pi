begin;
alter table wanted_mainnet.photos drop constraint photos_slot_check, alter column slot type bigint, add constraint photos_slot_positive check(slot>0);
alter table wanted_mainnet.photos add column jpeg bytea check(octet_length(jpeg) between 4 and 120000);
do $migration$
declare src text:=pg_get_functiondef('public.wanted_mainnet_market(text,jsonb)'::regprocedure);
begin
 if strpos(src,'town,terms);')=0 or strpos(src,'owner_id=subject as mine from wanted_mainnet.listings')=0 or strpos(src,'elsif op=''swap'' then')=0 then raise exception 'Unexpected market version'; end if;
 src:=replace(src,'town,terms);',$code$town,terms) returning id into target;
 elsif op='photos' then
  perform 1 from wanted_mainnet.listings where id=target and owner_id=subject and status='published' for update;
  if not found then raise insufficient_privilege; end if;
  if payload ? 'remove' then
   delete from wanted_mainnet.photos where listing_id=target and object_id=(payload->>'remove')::uuid;
  else
   if jsonb_array_length(payload->'images') is distinct from 1 then raise invalid_parameter_value; end if;
   insert into wanted_mainnet.photos(listing_id,slot,object_id,jpeg)
   values(target,(select coalesce(max(slot),0)+1 from wanted_mainnet.photos where listing_id=target),(payload->>'photo')::uuid,decode(payload->'images'->>0,'base64'))
   on conflict(object_id) do nothing;
   if not found and not exists(select 1 from wanted_mainnet.photos where listing_id=target and object_id=(payload->>'photo')::uuid) then raise insufficient_privilege; end if;
  end if;
  return jsonb_build_object('ok',true);
 elsif op='gallery' then
  return (select jsonb_build_object('count',count(*),'photo',(select jsonb_build_object('id',p.object_id,'data',replace(encode(p.jpeg,'base64'),chr(10),''))
    from wanted_mainnet.photos p where p.listing_id=target and p.jpeg is not null order by p.slot limit 1 offset coalesce((payload->>'position')::int,0)))
   from wanted_mainnet.photos x where x.listing_id=target and x.jpeg is not null
   having exists(select 1 from wanted_mainnet.listings l where l.id=target and l.status='published'));$code$);
 src:=replace(src,'elsif op=''swap'' then',$code$delete from wanted_mainnet.photos where listing_id=target;
 elsif op='swap' then$code$);
 src:=replace(src,'owner_id=subject as mine from wanted_mainnet.listings','exists(select 1 from wanted_mainnet.photos p where p.listing_id=listings.id and p.jpeg is not null) as has_photos,owner_id=subject as mine from wanted_mainnet.listings');
 if strpos(src,'return jsonb_build_object(')=0 then raise exception 'Missing return'; end if;
 src:=replace(src,'return jsonb_build_object(',$code$if op='publish' and jsonb_array_length(payload->'images')=1 then
  insert into wanted_mainnet.photos(listing_id,slot,jpeg) values(target,1,decode(payload->'images'->>0,'base64'));
 end if;
 return jsonb_build_object('published_id',case when op='publish' then target end,$code$);
 execute src;
end $migration$;
commit;
