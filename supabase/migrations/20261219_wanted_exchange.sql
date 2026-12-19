-- Wanted Testnet only. Apply after market_listings. No existing data is copied.
begin;
alter table public.market_listings add column exchange_closed boolean not null default false;
grant select(exchange_closed),update(exchange_closed) on public.market_listings to service_role;
create table public.market_trades (
 id uuid primary key default gen_random_uuid(),
 wanted uuid not null, offered uuid not null check(offered<>wanted),
 owner_key text not null, buyer_key text not null check(buyer_key<>owner_key),
 author_key text not null, terms text not null, expires_at timestamptz not null,
 state text not null default 'pending' check(state in ('pending','reserved','completed','cancelled','declined','disputed','expired','changed')),
 buyer_done boolean not null default false, owner_done boolean not null default false,
 version int not null default 1, updated_at timestamptz not null default now(),
 history jsonb not null default '[]'
);
alter table public.market_trades enable row level security;
revoke all on public.market_trades from public, anon, authenticated, service_role;
grant select,insert,update on public.market_trades to service_role;
create index on public.market_trades(wanted,state);
create index on public.market_trades(offered,state);
create index on public.market_trades(owner_key,updated_at desc);
create index on public.market_trades(buyer_key,updated_at desc);

-- Listing edits and deletions must not invalidate a confirmed exchange.
create function public.guard_wanted_trade() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if exists(select from public.market_trades where old.id in (wanted,offered) and (state in ('reserved','disputed') or (state='completed' and tg_op='UPDATE'))) then
  raise exception 'listing locked' using errcode='23505';
 end if;
 update public.market_trades set state='changed',version=version+1,updated_at=now()
 where old.id in (wanted,offered) and state='pending';
 if tg_op='DELETE' then return old; end if;
 return new;
end $$;
revoke all on function public.guard_wanted_trade() from public,anon,authenticated;
create trigger wanted_trade_guard before update of rev,owner_id,id or delete on public.market_listings for each row execute function public.guard_wanted_trade();

create function public.wanted_exchange(actor text, cmd jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare
 op text:=cmd->>'op'; a uuid; b uuid; x public.market_trades; own text; note text:=btrim(cmd->>'terms');
 newstate text; stamp timestamptz:=clock_timestamp(); days int;
begin
 if actor is null or actor !~ '^[a-f0-9]{64}$' or op is null then return null; end if;
 if op='list' then
  return (select coalesce(jsonb_agg(item),'[]') from (
   select jsonb_build_object('id',id,'wanted',wanted,'offered',offered,'version',version,
    'terms',terms,'until',expires_at,'history',history,'mine',actor=author_key,
    'confirmed',case when actor=owner_key then owner_done else buyer_done end,
    'other',case when actor=owner_key then buyer_done else owner_done end,
    'state',case when state='pending' and expires_at<=stamp then 'expired' else state end) item
   from public.market_trades where actor in(owner_key,buyer_key)
   order by (state in ('reserved','disputed')) desc,updated_at desc,id limit 100
  ) recent);
 end if;
 if op in ('create','counter','dispute') and (note is null or length(note) not between 5 and 600) then return null; end if;
 if op in ('create','counter') then
  days:=(cmd->>'days')::int;
  if days is null or days not in (1,3,7) then return null; end if;
 end if;
 if op='create' then
  a:=(cmd->>'wanted')::uuid; b:=(cmd->>'offered')::uuid;
 else
  select wanted,offered into a,b from public.market_trades where id=(cmd->>'id')::uuid and actor in (owner_key,buyer_key);
 end if;
 if a is null or b is null or a=b then return null; end if;
 -- Serialize overlapping pairs in a stable order, including reversed offers.
 perform id from public.market_listings where id in (a,b) order by id for update;
 stamp:=clock_timestamp();
 if op='create' then
  select owner_id into own from public.market_listings where id=a and rev=(cmd->>'wantedRev')::uuid;
  if own is null or own=actor or not exists(select from public.market_listings where id=b and owner_id=actor and rev=(cmd->>'offeredRev')::uuid)
   or exists(select from public.market_trades where (wanted in (a,b) or offered in (a,b)) and
    (state in ('reserved','disputed','completed') or (state='pending' and expires_at>stamp and wanted in (a,b) and offered in (a,b)))) then return null; end if;
  insert into public.market_trades(wanted,offered,owner_key,buyer_key,author_key,terms,expires_at,history)
   values(a,b,own,actor,actor,note,stamp+make_interval(days=>days),jsonb_build_array(jsonb_build_object('op',op,'at',stamp,'text',note))) returning * into x;
  return jsonb_build_object('id',x.id);
 end if;
 select * into x from public.market_trades where id=(cmd->>'id')::uuid and actor in(owner_key,buyer_key) for update;
 if not found or x.version is distinct from (cmd->>'version')::int then return null; end if;
 if x.state='pending' and x.expires_at>stamp then
  if op='cancel' and actor=x.author_key then newstate:='cancelled';
  elsif actor=x.author_key then return null;
  elsif op='decline' then newstate:='declined';
  elsif op='counter' and x.version<12 then
   newstate:='pending'; x.author_key:=actor; x.terms:=note; x.expires_at:=stamp+make_interval(days=>days);
  elsif op='accept' then
   newstate:='reserved';
   update public.market_trades set state='changed',version=version+1,updated_at=stamp
    where id<>x.id and (wanted in (a,b) or offered in (a,b)) and state='pending';
  else return null; end if;
 elsif x.state='reserved' then
  if op='dispute' then newstate:='disputed';
  elsif op='cancel' and not x.owner_done and not x.buyer_done then newstate:='cancelled';
  elsif op='confirm' then
   if actor=x.owner_key and not x.owner_done then x.owner_done:=true;
   elsif actor=x.buyer_key and not x.buyer_done then x.buyer_done:=true;
   else return null; end if;
   newstate:=case when x.owner_done and x.buyer_done then 'completed' else 'reserved' end;
  else return null; end if;
 else return null; end if;
 update public.market_trades set state=newstate,version=version+1,updated_at=stamp,
  buyer_done=x.buyer_done,owner_done=x.owner_done,author_key=x.author_key,terms=x.terms,expires_at=x.expires_at,
  history=history||jsonb_build_object('op',op,'at',stamp,'text',case when op in ('counter','dispute') then note end)
 where id=x.id;
 if newstate='completed' then
  update public.market_listings set exchange_closed=true where id in (a,b);
 end if;
 return jsonb_build_object('id',x.id);
end $$;
revoke all on function public.wanted_exchange(text,jsonb) from public,anon,authenticated;
grant execute on function public.wanted_exchange(text,jsonb) to service_role;
commit;
