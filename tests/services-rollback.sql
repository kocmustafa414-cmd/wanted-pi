begin;
set local role service_role;
do $$
declare a text:=repeat('a',64);b text:=repeat('b',64); c text:=repeat('c',64); x jsonb; rid bigint; oid bigint; jid bigint;
begin
perform public.wanted_service_v1(a,'profile','buyer','{"fullName":"QA1"}');
perform public.wanted_service_v1(b,'profile','provider','{"fullName":"QA2"}');
x:=public.wanted_service_v1(a,'profile','buyer','{"fullName":"Edit"}');
if x#>>'{profile,0,fullName}' is distinct from 'Edit' then raise exception 'edit'; end if;
x:=public.wanted_service_v1(a,'request','buyer','{"title":"QA"}');
rid:=(x#>>'{request,0,id}')::bigint;
x:=public.wanted_service_v1(b,'offer','provider',jsonb_build_object('id',rid,'price','12'));
oid:=(x#>>'{offer,0,id}')::bigint;
x:=public.wanted_service_v1(a,'select','buyer',jsonb_build_object('id',oid));
jid:=(x#>>'{job,0,id}')::bigint;
perform public.wanted_service_v1(b,'message','provider',jsonb_build_object('id',jid,'message','Test'));
x:=public.wanted_service_v1(a,'state','buyer','{}');
if x#>>'{message,0,message}' is distinct from 'Test' then raise exception 'message';end if;
if public.wanted_service_v1(c,'state','buyer','{}') <> '{}'::jsonb then raise exception 'leak';end if;
begin
perform public.wanted_service_v1(c,'message','buyer',jsonb_build_object('id',jid,'message','test'));
raise exception 'unprotected';
exception when no_data_found then null;end;
perform public.wanted_service_v1(a,'complete','buyer',jsonb_build_object('id',jid));
perform public.wanted_service_v1(a,'review','buyer',jsonb_build_object('id',jid,'stars',5));
if public.wanted_service_v1(b,'state','provider','{}')#>>'{review,0,stars}' is distinct from '5' then raise exception 'review';end if;
end $$;
select 'PASS' test; rollback;