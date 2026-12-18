-- Only for the isolated Wanted Testnet database. No legacy tables are modified.
create schema wanted_services;
revoke all on schema wanted_services from public,anon,authenticated;
grant usage on schema wanted_services to service_role;
create table wanted_services.records (
 id bigint generated always as identity primary key,
 kind text not null check(kind in ('profile','request','offer','job','message','review')),
 actor text not null check(actor ~ '^[0-9a-f]{64}$'),
 peer text check(peer ~ '^[0-9a-f]{64}$'),
 parent bigint references wanted_services.records(id),
 data jsonb not null check(jsonb_typeof(data)='object' and octet_length(data::text)<=48000),
 created_at timestamptz not null default now()
);
alter table wanted_services.records enable row level security;
revoke all on wanted_services.records from public,anon,authenticated;
grant select,insert,update(data) on wanted_services.records to service_role;
grant usage on sequence wanted_services.records_id_seq to service_role;
create unique index one_profile on wanted_services.records(actor) where kind='profile';
create unique index one_offer on wanted_services.records(actor,parent) where kind='offer';
create unique index one_review on wanted_services.records(parent) where kind='review';
create unique index one_job on wanted_services.records(parent) where kind='job';
create index by_actor on wanted_services.records(actor,kind,id desc);
create index by_peer on wanted_services.records(peer,kind,id desc);
create index by_kind on wanted_services.records(kind,id desc);

create function public.wanted_service_v1(who text, op text, mode text, args jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare
 r wanted_services.records%rowtype;
 o wanted_services.records%rowtype;
 j wanted_services.records%rowtype;
 p jsonb;
 x bigint;
 result jsonb;
begin
 if who is null or who !~ '^[a-f0-9]{64}$' or mode is null or mode not in ('buyer','provider') or op is null or args is null or jsonb_typeof(args)<>'object' then raise exception 'denied'; end if;
 select data into p from wanted_services.records where actor=who and kind='profile';
 x:=(args->>'id')::bigint;
 if op='profile' then
  insert into wanted_services.records(kind,actor,data) values('profile',who,args)
    on conflict(actor) where kind='profile' do update set data=excluded.data;
 elsif op='request' and mode='buyer' and p is not null then
  insert into wanted_services.records(kind,actor,data) values('request',who,args||jsonb_build_object('status','open'));
 elsif op='offer' and mode='provider' and p is not null then
  select * into strict r from wanted_services.records where kind='request' and id=x and actor<>who and data->>'status' in ('open','offer_waiting') for update;
  insert into wanted_services.records(kind,actor,peer,parent,data) values('offer',who,r.actor,x,
    (args-'id')||jsonb_build_object('requestId',x,'requestTitle',r.data->>'title','sector',r.data->>'sector','job',r.data->>'job','providerName',p->>'fullName','company',p->>'company','experience',p->>'experience','status','pending','feePaid',''));
  update wanted_services.records set data=data||'{"status":"offer_waiting"}' where id=x;
 elsif op in ('select','ignore') and mode='buyer' then
  select * into strict o from wanted_services.records where kind='offer' and id=x and peer=who and data->>'status'='pending';
  select * into strict r from wanted_services.records where id=o.parent and actor=who and kind='request' and data->>'status'='offer_waiting' for update;
  if not exists(select 1 from wanted_services.records where id=x and data->>'status'='pending') then raise exception 'stale'; end if;
  if op='ignore' then update wanted_services.records set data=data||'{"status":"ignored"}' where id=x;
  else
   update wanted_services.records set data=data||jsonb_build_object('status',case when id=x then 'selected' else 'ignored' end) where kind='offer' and parent=r.id;
   update wanted_services.records set data=data||'{"status":"in_progress"}' where id=r.id;
   insert into wanted_services.records(kind,actor,peer,parent,data) values('job',who,o.actor,r.id,
    jsonb_build_object('requestId',r.id,'offerId',x,'title',r.data->>'title','providerName',o.data->>'providerName','company',o.data->>'company','price',o.data->>'price','status','started','startedAt',now()));
  end if;
 elsif op in ('message','complete','review') then
  select * into strict j from wanted_services.records where kind='job' and id=x and ((mode='buyer' and actor=who) or (mode='provider' and peer=who)) for update;
  if op='message' then
   insert into wanted_services.records(kind,actor,peer,parent,data) values('message',who,case when j.actor=who then j.peer else j.actor end,x,
    jsonb_build_object('jobId',x,'message',args->>'message','senderKey',mode,'receiverKey',case when mode='buyer' then 'provider' else 'buyer' end,'createdAt',now()));
  elsif op='complete' and j.data->>'status'='started' then
   update wanted_services.records set data=data||jsonb_build_object('status','completed','completedAt',now()) where id in (x,j.parent,(j.data->>'offerId')::bigint);
  elsif op='review' and mode='buyer' and j.data->>'status'='completed' and (args->>'stars')::integer between 1 and 5 then
   insert into wanted_services.records(kind,actor,peer,parent,data) values('review',who,j.peer,x,(args-'id')||jsonb_build_object('jobId',x,'jobTitle',j.data->>'title','providerName',j.data->>'providerName','createdAt',now()));
  else raise exception 'denied'; end if;
 elsif op<>'state' then raise exception 'denied'; end if;
 select jsonb_object_agg(kind,items) into result from (
   select kind,jsonb_agg(data||jsonb_build_object('id',id)||case when kind='request' then jsonb_build_object('owner',case when actor=who then 'me' else 'other' end) else '{}'::jsonb end order by id desc) items
   from (select kind,id,data,row_number() over(partition by kind order by id desc) as n,actor from wanted_services.records
   where (kind='profile' and actor=who)
    or (kind='request' and ((mode='buyer' and actor=who) or (mode='provider' and actor<>who and data->>'status' in ('open','offer_waiting'))))
    or (kind='offer' and ((mode='buyer' and peer=who) or (mode='provider' and actor=who)))
    or (kind in ('job','review') and ((mode='buyer' and actor=who) or (mode='provider' and peer=who)))
    or (kind='message' and (actor=who or peer=who) and exists(select 1 from wanted_services.records job where job.id=records.parent and ((mode='buyer' and job.actor=who) or (mode='provider' and job.peer=who))))
   ) visible where n<=200 group by kind
 ) grouped;
 return coalesce(result,'{}'::jsonb);
end $$;
revoke all on function public.wanted_service_v1(text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.wanted_service_v1(text,text,text,jsonb) to service_role;
grant select(id,owner_uid,full_name,company,profession,document_type,file_url,status,created_at),insert(owner_uid,full_name,company,profession,document_type,file_url,status) on public.wanted_documents to service_role;
notify pgrst,'reload schema';