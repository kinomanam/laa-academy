create schema if not exists laa_private;
revoke all on schema laa_private from public, anon, authenticated;
create table laa_private.application_config (id boolean primary key default true check (id), key_hash text not null);
-- Provision the intake key hash separately; never commit the runtime secret.
create table public.laa_applications (
 id uuid primary key,
 created_at timestamptz not null default now(),
 full_name text not null check (char_length(trim(full_name)) between 2 and 100),
 contact text not null check (char_length(trim(contact)) between 5 and 150),
 program text not null check (program in ('Դեռ չեմ կողմնորոշվել','Անգլերենի հիմքեր','Անգլերենի զարգացում','Մասնագիտական անգլերեն')),
 lesson_format text not null check (lesson_format in ('Անհատական','Խմբային','Դեռ չեմ որոշել')),
 wants_test boolean not null default false,
 consent_at timestamptz not null default now(),
 status text not null default 'new' check (status in ('new','contacted','enrolled','closed')),
 source text not null default 'website'
);
alter table public.laa_applications enable row level security;
revoke all on public.laa_applications from public, anon, authenticated;
grant all on public.laa_applications to service_role;
create index laa_applications_created_at_idx on public.laa_applications(created_at desc);
create index laa_applications_contact_created_idx on public.laa_applications(lower(contact),created_at desc);
create function public.submit_laa_application(api_key text, request_id uuid, full_name text, contact_value text, program_value text, format_value text, wants_test_value boolean, consent_value boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
 if not exists (select 1 from laa_private.application_config c where c.key_hash=encode(sha256(convert_to(api_key,'UTF8')),'hex')) then
  raise exception 'unauthorized' using errcode='42501';
 end if;
 if consent_value is distinct from true then raise exception 'consent_required' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(lower(trim(contact_value)),0));
 if exists(select 1 from public.laa_applications a where a.id=request_id) then return; end if;
 if (select count(*) from public.laa_applications a where lower(a.contact)=lower(trim(contact_value)) and a.created_at>now()-interval '1 hour') >= 3 then
  raise exception 'rate_limit' using errcode='P0001';
 end if;
 insert into public.laa_applications(id,full_name,contact,program,lesson_format,wants_test)
 values(request_id,trim(full_name),trim(contact_value),program_value,format_value,wants_test_value);
end;
$$;
revoke all on function public.submit_laa_application(text,uuid,text,text,text,text,boolean,boolean) from public, authenticated;
grant execute on function public.submit_laa_application(text,uuid,text,text,text,text,boolean,boolean) to anon;
