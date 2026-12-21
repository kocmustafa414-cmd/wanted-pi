-- Read-only post-install checks. Expect three rows, all checks true.
with access_checks as (
  select bool_and(
    not has_schema_privilege(r, 'wanted_mainnet', 'USAGE')
    and has_function_privilege(r, 'public.wanted_mainnet_profile(text,text,text)', 'EXECUTE') = (r = 'service_role')
  ) as roles_ok
  from unnest(array['anon','authenticated','service_role']) as roles(r)
)
select c.relname, c.relrowsecurity as rls_enabled, a.roles_ok,
  not exists (
    select 1 from unnest(array['anon','authenticated','service_role']) as roles(r)
    where has_table_privilege(r,c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
  ) as direct_access_blocked
from pg_class c cross join access_checks a
where c.relnamespace = 'wanted_mainnet'::regnamespace
  and c.relname in ('profiles','requests','offers') and c.relkind='r'
order by c.relname;
