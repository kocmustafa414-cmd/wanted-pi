begin;
alter table wanted_mainnet.messages add column source_lang text check(source_lang in ('tr','en','zh'));
create function public.wanted_mainnet_chat_lang(subject text, conversation uuid, content text, lang text)
returns table(message_id uuid, mine boolean, message_body text, sent_at timestamptz, source_lang text)
language plpgsql security definer set search_path='' as $$
declare actor text;
begin
 select case when buyer=subject then 'buyer' else 'provider' end into actor
 from wanted_mainnet.threads where id=conversation and subject in (buyer,provider);
 if actor is null then raise insufficient_privilege; end if;
 if content is not null then
  if lang is null then raise invalid_parameter_value; end if;
  insert into wanted_mainnet.messages(thread_id,sender_role,body,source_lang) values(conversation,actor,trim(content),lang);
 end if;
 return query select m.id,m.sender_role=actor,m.body,m.created_at,m.source_lang from wanted_mainnet.messages m
 where m.thread_id=conversation order by m.created_at desc,m.id desc limit 50;
end $$;
revoke all on function public.wanted_mainnet_chat_lang(text,uuid,text,text) from public,anon,authenticated;
grant execute on function public.wanted_mainnet_chat_lang(text,uuid,text,text) to service_role;
commit;
