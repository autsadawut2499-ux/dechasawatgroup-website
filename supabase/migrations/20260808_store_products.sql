-- Dechasawatgroup — Digital Store products
-- Run once in your Dechasawat Supabase SQL Editor:
-- https://supabase.com/dashboard/project/_/sql/new
--
-- Creates `store_products` for Admin > Digital Store and public /store pages.
-- Same permissive anon RLS model as blog_posts (client-side admin PIN only).
-- Source file URLs are stored for later paid access control — do not treat
-- public bucket URLs as secure delivery until checkout + signed URLs land.

create extension if not exists pgcrypto;

create table if not exists public.store_products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('web_app', 'plugin', 'tool', 'pwa')),
  author_name text not null default '',
  price numeric(12, 2) not null default 0,
  is_free boolean not null default false,
  currency text not null default 'THB',
  short_intro text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  advantages text not null default '',
  item_counters jsonb not null default '{"appState":0,"components":0,"customFunctions":0,"dataTypes":0,"pages":0}'::jsonb,
  features jsonb not null default '[]'::jsonb,
  tech_stack jsonb not null default '[]'::jsonb,
  platforms jsonb not null default '[]'::jsonb,
  version text not null default '1.0',
  thumbnail_url text not null default '',
  screenshot_urls jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  instructions text not null default '',
  license text not null default '',
  source_file_url text not null default '',
  live_demo_url text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists store_products_slug_idx on public.store_products (slug);
create index if not exists store_products_published_created_at_idx
  on public.store_products (published, created_at desc);
create index if not exists store_products_category_idx on public.store_products (category);

create or replace function public.set_store_products_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_store_products_updated_at on public.store_products;
create trigger trg_store_products_updated_at
before update on public.store_products
for each row execute function public.set_store_products_updated_at();

alter table public.store_products enable row level security;

drop policy if exists "Public can view store products" on public.store_products;
create policy "Public can view store products"
on public.store_products for select
to anon, authenticated
using (true);

drop policy if exists "Public can insert store products" on public.store_products;
create policy "Public can insert store products"
on public.store_products for insert
to anon, authenticated
with check (true);

drop policy if exists "Public can update store products" on public.store_products;
create policy "Public can update store products"
on public.store_products for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Public can delete store products" on public.store_products;
create policy "Public can delete store products"
on public.store_products for delete
to anon, authenticated
using (true);

do $$
begin
  do $do$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'store_products'
  ) then
    alter publication supabase_realtime add table public.store_products;
  end if;
end$do$;
exception
  when duplicate_object then null;
end $$;

-- Ensure navbar points at the in-site Digital Store (not an external placeholder).
update public.site_settings
set content = jsonb_set(
  content,
  '{navbar,links}',
  (
    select coalesce(jsonb_agg(elem), '[]'::jsonb)
    from (
      select elem
      from jsonb_array_elements(content->'navbar'->'links') elem
      where elem->>'id' <> 'nav_digital_warehouse'
        and coalesce(elem->>'href', '') not ilike '%marketplace.flutterflow.io%'
        and elem->>'id' <> 'nav_digital_store'
    ) cleaned
  ) || jsonb_build_array(
    jsonb_build_object(
      'id', 'nav_digital_store',
      'label', 'คลังสินค้าดิจิตอล',
      'href', '/store'
    )
  )
)
where id = 1;
