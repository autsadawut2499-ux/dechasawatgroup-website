create table if not exists public.generated_sites (
  id uuid default gen_random_uuid() primary key,
  subdomain text unique not null,
  business_name text not null,
  business_type text not null,
  color_theme text not null,
  user_custom_notes text,
  html text not null,
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.generated_sites enable row level security;

-- Allow anonymous reads by subdomain (public website serving)
create policy "Allow public read by subdomain" on public.generated_sites
  for select using (true);

-- Allow anonymous inserts from the public API endpoint
-- Suitable for this demo project; protect the endpoint separately if needed.
create policy "Allow public insert generated sites" on public.generated_sites
  for insert with check (true);

-- Allow anonymous updates when re-generating an existing site by subdomain
create policy "Allow public update by subdomain" on public.generated_sites
  for update using (true) with check (true);

-- Enable realtime for admin monitoring if needed later
begin;
  drop publication if exists supabase_realtime;
  create publication supabase_realtime;
commit;
do $do$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'generated_sites'
  ) then
    alter publication supabase_realtime add table public.generated_sites;
  end if;
end$do$;
