begin;
create table wanted_mainnet.listings (
 id uuid primary key default gen_random_uuid(),
 owner_id text not null references wanted_mainnet.profiles(owner_id),
 category text not null check(category in ('land','sale','rent','vehicle','electronics')),
 title text not null check(length(trim(title)) between 3 and 120),
 description text not null check(length(trim(description)) between 1 and 4000),
 location text not null check(length(trim(location)) between 1 and 150),
 price_pi numeric not null check(price_pi>0 and price_pi<100000000 and scale(price_pi)<=7),
 status text not null default 'draft' check(status in ('draft','published','closed')),
 created_at timestamptz not null default now(),
 unique(id,owner_id)
);
create table wanted_mainnet.favorites (
 owner_id text references wanted_mainnet.profiles(owner_id),
 listing_id uuid references wanted_mainnet.listings(id),
 primary key(owner_id,listing_id)
);
create table wanted_mainnet.photos (
 listing_id uuid not null references wanted_mainnet.listings(id),
 slot smallint check(slot between 1 and 10),
 object_id uuid not null unique default gen_random_uuid(),
 primary key(listing_id,slot)
);
alter table wanted_mainnet.offers add unique(id,buyer,provider);
create table wanted_mainnet.threads (
 id uuid primary key default gen_random_uuid(),
 listing_id uuid, offer_id uuid unique,
 buyer text not null references wanted_mainnet.profiles(owner_id),
 provider text not null references wanted_mainnet.profiles(owner_id),
 check(buyer<>provider and num_nonnulls(listing_id,offer_id)=1),
 foreign key(listing_id,provider) references wanted_mainnet.listings(id,owner_id),
 foreign key(offer_id,buyer,provider) references wanted_mainnet.offers(id,buyer,provider),
 unique(listing_id,buyer)
);
create table wanted_mainnet.messages (
 id uuid primary key default gen_random_uuid(),
 thread_id uuid not null references wanted_mainnet.threads(id),
 sender_role text not null check(sender_role in ('buyer','provider')),
 body text not null check(length(trim(body)) between 1 and 2000),
 created_at timestamptz not null default now()
);
create index thread_history on wanted_mainnet.messages(thread_id,created_at,id);
alter table wanted_mainnet.listings enable row level security;
alter table wanted_mainnet.photos enable row level security;
alter table wanted_mainnet.favorites enable row level security;
alter table wanted_mainnet.threads enable row level security;
alter table wanted_mainnet.messages enable row level security;
revoke all on all tables in schema wanted_mainnet from public,anon,authenticated,service_role;
-- Only a trusted server can supply the verified subject. Sender role is derived.
create function public.wanted_mainnet_chat(subject text, conversation uuid, content text default null)
returns table(message_id uuid, mine boolean, message_body text, sent_at timestamptz)
language plpgsql security definer set search_path='' as $$
declare actor text;
begin
 select case when buyer=subject then 'buyer' else 'provider' end into actor
 from wanted_mainnet.threads where id=conversation and subject in (buyer,provider);
 if actor is null then raise insufficient_privilege; end if;
 if content is not null then
 insert into wanted_mainnet.messages(thread_id,sender_role,body) values(conversation,actor,trim(content));
 end if;
 return query select m.id,m.sender_role=actor,m.body,m.created_at from wanted_mainnet.messages m
 where m.thread_id=conversation order by m.created_at desc,m.id desc limit 50;
end $$;
revoke all on function public.wanted_mainnet_chat(text,uuid,text) from public,anon,authenticated;
grant execute on function public.wanted_mainnet_chat(text,uuid,text) to service_role;

create function public.wanted_mainnet_market(subject text, payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 op text:=payload->>'action';
 target uuid:=(payload->>'id')::uuid;
 owner_key text;
 chosen wanted_mainnet.offers%rowtype;
begin
 if not exists (select 1 from wanted_mainnet.profiles where owner_id=subject) then raise insufficient_privilege; end if;
 if op='request' then
  insert into wanted_mainnet.requests(buyer,title) values(subject,trim(payload->>'title'));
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
  insert into wanted_mainnet.listings(owner_id,category,title,description,location,price_pi,status)
  values(subject,payload->>'category',trim(payload->>'title'),trim(payload->>'description'),trim(payload->>'location'),(payload->>'price')::numeric,'published');
 elsif op='close' then
  update wanted_mainnet.listings set status='closed' where id=target and owner_id=subject;
  if not found then raise insufficient_privilege; end if;
 elsif op='contact' then
  insert into wanted_mainnet.threads(listing_id,buyer,provider)
  select id,subject,owner_id from wanted_mainnet.listings where id=target and owner_id<>subject and status='published' on conflict do nothing;
 elsif op is distinct from 'browse' then raise invalid_parameter_value;
 end if;
 return jsonb_build_object(
 'requests',coalesce((select jsonb_agg(x) from (select r.id,r.title,r.buyer=subject as mine from wanted_mainnet.requests r
 where not exists(select 1 from wanted_mainnet.offers o where o.request_id=r.id and (o.accepted_at is not null or o.provider=subject)) order by r.created_at desc limit 100)x),'[]'),
 'offers',coalesce((select jsonb_agg(x) from (select o.id,r.title,o.amount_pi::text as price,o.buyer=subject as mine,o.accepted_at is not null as accepted,
 exists(select 1 from wanted_mainnet.offers a where a.request_id=r.id and a.accepted_at is not null) as closed
 from wanted_mainnet.offers o join wanted_mainnet.requests r on r.id=o.request_id where subject in(o.buyer,o.provider) order by o.id limit 100)x),'[]'),
 'listings',coalesce((select jsonb_agg(x) from (select id,title,description,location,category,price_pi::text as price,owner_id=subject as mine from wanted_mainnet.listings where status='published' order by created_at desc limit 100)x),'[]'),
 'threads',coalesce((select jsonb_agg(x) from (select t.id,coalesce(l.title,r.title) as title from wanted_mainnet.threads t left join wanted_mainnet.listings l on t.listing_id=l.id left join wanted_mainnet.offers o on o.id=t.offer_id left join wanted_mainnet.requests r on r.id=o.request_id where subject in(t.buyer,t.provider) limit 100)x),'[]'));
end $$;
revoke all on function public.wanted_mainnet_market(text,jsonb) from public,anon,authenticated;
grant execute on function public.wanted_mainnet_market(text,jsonb) to service_role;
commit;
