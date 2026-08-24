-- SkyNine â€” Multi-language support for AI-generated customer websites.
-- Run once in the Supabase SQL Editor after the service is back online.

-- Locales table stores translated versions of each generated site.
-- The primary generated_sites row stays as the source/default locale.
create table if not exists public.generated_site_locales (
  id uuid default gen_random_uuid() primary key,
  site_id uuid not null references public.generated_sites(id) on delete cascade,
  locale text not null check (locale in ('th', 'en')),
  html text not null,
  business_name text not null,
  business_type text not null,
  color_theme text not null,
  user_custom_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (site_id, locale)
);

-- Fast lookup of a translated site by generated-site ID + locale
create index if not exists idx_generated_site_locales_lookup
  on public.generated_site_locales (site_id, locale);

-- RLS: public can read/insert/update their own locale versions (same anonymous model as generated_sites)
alter table public.generated_site_locales enable row level security;

drop policy if exists "Allow public read generated site locales" on public.generated_site_locales;
 create policy "Allow public read generated site locales" on public.generated_site_locales
  for select using (true);

drop policy if exists "Allow public insert generated site locales" on public.generated_site_locales;
 create policy "Allow public insert generated site locales" on public.generated_site_locales
  for insert with check (true);

drop policy if exists "Allow public update generated site locales" on public.generated_site_locales;
 create policy "Allow public update generated site locales" on public.generated_site_locales
  for update using (true) with check (true);

drop policy if exists "Allow public delete generated site locales" on public.generated_site_locales;
 create policy "Allow public delete generated site locales" on public.generated_site_locales
  for delete using (true);
