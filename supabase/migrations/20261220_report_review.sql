begin;
alter table wanted_services.chat_reports
  add column case_id bigint generated always as identity unique,
  add column outcome text check(outcome in ('dismissed','escalated')),
  add column reviewed_at timestamptz,
  add column reviewer text;

create function public.wanted_report_review(case_number bigint, decision text, operator_hash text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare result jsonb;
begin
  if operator_hash is null or operator_hash !~ '^[0-9a-f]{64}$' then raise exception 'invalid operator'; end if;
  if case_number is not null or decision is not null then
    if case_number is null or decision is null or decision not in ('dismissed','escalated') then
      raise exception 'invalid decision';
    end if;
    update wanted_services.chat_reports set outcome=decision,reviewed_at=now(),reviewer=operator_hash
      where case_id=case_number and outcome is null;
    if not found then return '{"conflict":true}'::jsonb; end if;
  end if;
  select coalesce(jsonb_agg(to_jsonb(r) order by (r.outcome is null) desc,r.case_id),'[]') into result
  from (
    (select case_id,offer_id,reason,reported_at,outcome,reviewed_at from wanted_services.chat_reports
      where outcome is null order by case_id limit 50)
    union all
    (select case_id,offer_id,reason,reported_at,outcome,reviewed_at from wanted_services.chat_reports
      where outcome is not null order by reviewed_at desc limit 20)
  ) r;
  return jsonb_build_object('reports',result);
end $$;
revoke all on function public.wanted_report_review(bigint,text,text) from public,anon,authenticated;
grant execute on function public.wanted_report_review(bigint,text,text) to service_role;
commit;
