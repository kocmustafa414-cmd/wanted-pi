begin;
alter table wanted_mainnet.profiles add column service_details jsonb not null default '{}'::jsonb
 check (jsonb_typeof(service_details)='object' and octet_length(service_details::text)<=8192);
create function public.wanted_mainnet_service_profile(subject text,profile_name text,job_title text,details jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if profile_name is not null then
  if details is null or jsonb_typeof(details)<>'object' then raise exception 'invalid profile'; end if;
  result:=public.wanted_mainnet_profile(subject,profile_name,job_title);
  update wanted_mainnet.profiles set service_details=case when profession='' then '{}'::jsonb else details||jsonb_build_object('job',profession) end where owner_id=subject;
 end if;
 select jsonb_build_object('name',display_name,'profession',profession,'details',
  case when service_details->>'job'=profession then service_details-'job' else '{}'::jsonb end)
 into result from wanted_mainnet.profiles where owner_id=subject;
 return coalesce(result,'{}'::jsonb);
end $$;
revoke all on function public.wanted_mainnet_service_profile(text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.wanted_mainnet_service_profile(text,text,text,jsonb) to service_role;
commit;
