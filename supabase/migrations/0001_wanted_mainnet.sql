-- Only for a new, isolated database. No imported identities or demo rows.
begin;
create schema wanted_mainnet;
revoke all on schema wanted_mainnet from public, anon, authenticated, service_role;
create table wanted_mainnet.profiles (
  owner_id text primary key check(owner_id ~ '^[a-f0-9]{64}$'),
  display_name text not null check(length(trim(display_name)) between 1 and 60),
  profession text not null default '' check(length(profession)<=80),
  updated_at timestamptz not null default now()
);
create table wanted_mainnet.requests (
  id uuid primary key default gen_random_uuid(),
  buyer text not null references wanted_mainnet.profiles(owner_id),
  title text not null check(length(trim(title)) between 3 and 100),
  created_at timestamptz not null default now(),
  unique(id,buyer)
);
create table wanted_mainnet.offers (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null,
  buyer text not null,
  provider text not null references wanted_mainnet.profiles(owner_id),
  amount_pi numeric not null check(amount_pi>0 and amount_pi<100000000 and scale(amount_pi)<=7),
  currency text not null default 'Pi' check(currency='Pi'),
  accepted_at timestamptz,
  check(provider<>buyer),
  foreign key (request_id,buyer) references wanted_mainnet.requests(id,buyer),
  unique(request_id,provider)
);
create unique index only_one_accepted on wanted_mainnet.offers(request_id) where accepted_at is not null;
alter table wanted_mainnet.profiles enable row level security;
alter table wanted_mainnet.requests enable row level security;
alter table wanted_mainnet.offers enable row level security;
revoke all on all tables in schema wanted_mainnet from public,anon,authenticated,service_role;
-- No browser role can supply its own identity. Only the verified server calls this function.
create function public.wanted_mainnet_profile(subject text, profile_name text, job_title text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare p wanted_mainnet.profiles;
begin
 if subject is null or subject !~ '^[a-f0-9]{64}$' then raise exception 'invalid subject'; end if;
 if profile_name is not null then
   insert into wanted_mainnet.profiles(owner_id,display_name,profession)
   values(subject,trim(profile_name),trim(coalesce(job_title,'')))
   on conflict(owner_id) do update set display_name=excluded.display_name,profession=excluded.profession,updated_at=now()
   returning * into p;
 else
   select * into p from wanted_mainnet.profiles where owner_id=subject;
 end if;
 if p.owner_id is null then return '{}'::jsonb; end if;
 return jsonb_build_object('name',p.display_name,'profession',p.profession);
end $$;
revoke all on function public.wanted_mainnet_profile(text,text,text) from public,anon,authenticated;
grant execute on function public.wanted_mainnet_profile(text,text,text) to service_role;
commit;
