-- Dechasawatgroup — Image uploads (Supabase Storage) + optional service images
-- Run this once in your Supabase project's SQL Editor (after the previous two
-- migrations have already been applied):
-- https://supabase.com/dashboard/project/_/sql/new
--
-- This migration:
--   1. Adds an `image_url` column to `service_items` so admins can optionally
--      upload a custom image that replaces the icon on a service card.
--   2. Creates a public Storage bucket called `site-images` (with folders
--      like portfolio/ and services/ managed automatically by the app) that
--      the admin panel's file uploader uses to store images uploaded
--      directly from an admin's computer.

-- =========================================================
-- 1. service_items.image_url
-- =========================================================
alter table public.service_items
  add column if not exists image_url text;

-- =========================================================
-- 2. Storage bucket: site-images (public read, public write via anon key)
-- =========================================================
insert into storage.buckets (id, name, public)
values ('site-images', 'site-images', true)
on conflict (id) do update set public = excluded.public;

-- NOTE: just like the other tables in this project, /admin only has a
-- client-side password gate (no real Supabase Auth), so uploads/deletes are
-- allowed for the anon/publishable key too. Tighten these to `to authenticated`
-- if you add real Supabase Auth later.
drop policy if exists "Public can view site images" on storage.objects;
create policy "Public can view site images"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'site-images');

drop policy if exists "Public can upload site images" on storage.objects;
create policy "Public can upload site images"
on storage.objects for insert
to anon, authenticated
with check (bucket_id = 'site-images');

drop policy if exists "Public can update site images" on storage.objects;
create policy "Public can update site images"
on storage.objects for update
to anon, authenticated
using (bucket_id = 'site-images')
with check (bucket_id = 'site-images');

drop policy if exists "Public can delete site images" on storage.objects;
create policy "Public can delete site images"
on storage.objects for delete
to anon, authenticated
using (bucket_id = 'site-images');
