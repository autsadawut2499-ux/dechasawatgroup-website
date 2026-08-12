-- Add creator contact / LINE link for Digital Store products.
-- Run once in the Dechasawat Supabase SQL Editor.

alter table public.store_products
  add column if not exists author_contact_url text not null default '';

comment on column public.store_products.author_contact_url is
  'LINE ID, line.me URL, or other creator contact link shown as ติดต่อผู้สร้าง on /store/[slug]';
