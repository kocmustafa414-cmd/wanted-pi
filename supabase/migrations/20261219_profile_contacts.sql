-- Wanted Testnet only. Deploy before the corresponding server route.
begin;
create or replace function public.wanted_profile_v2(who text, op text, mode text, args jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare
  payload jsonb;
  result jsonb;
begin
  if op is distinct from 'profile' or who is null or who !~ '^[a-f0-9]{64}$'
     or mode is null or mode not in ('buyer','provider')
     or jsonb_typeof(args) is distinct from 'object'
     or coalesce(trim(args->>'fullName'),'')=''
  then raise exception 'denied'; end if;
  if (args ? 'contactEmail' and (jsonb_typeof(args->'contactEmail') <> 'string' or length(args->>'contactEmail') > 254))
    or (args ? 'contactPhone' and (jsonb_typeof(args->'contactPhone') <> 'string' or length(args->>'contactPhone') > 28))
  then raise exception 'invalid contact'; end if;
  select jsonb_object_agg(key,value) into payload from jsonb_each(args)
    where key in ('fullName','location','company','profession','experience',
                  'certificates','about','services','contactEmail','contactPhone');
  insert into wanted_services.records as existing(kind,actor,data)
    values('profile',who,payload)
    on conflict(actor) where kind='profile' do update
    set data=existing.data || excluded.data;
  result:=public.wanted_service_v1(who,'state',mode,'{}'::jsonb);
  return (result #- '{profile,0,tcNo}') #- '{profile,0,iban}' #- '{profile,0,phone}' #- '{profile,0,piWallet}';
end $$;
revoke all on function public.wanted_profile_v2(text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.wanted_profile_v2(text,text,text,jsonb) to service_role;
notify pgrst,'reload schema';
commit;
