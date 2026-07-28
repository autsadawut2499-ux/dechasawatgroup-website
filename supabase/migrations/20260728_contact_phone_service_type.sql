-- Contact form fields: callback phone + service type dropdown
-- Safe to re-run. Existing `email` column is kept (stores phone for legacy rows).

alter table public.contact_messages
  add column if not exists phone text not null default '';

alter table public.contact_messages
  add column if not exists service_type text not null default '';

-- Backfill phone from legacy email values where phone is still empty.
update public.contact_messages
set phone = email
where coalesce(phone, '') = ''
  and coalesce(email, '') <> '';
