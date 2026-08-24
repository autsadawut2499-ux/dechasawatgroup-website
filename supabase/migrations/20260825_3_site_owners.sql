-- SkyNine — Customer/owner fields and default locale for generated_sites.
-- Run once in the Supabase SQL Editor after the service is back online.

alter table public.generated_sites
  add column if not exists customer_email text,
  add column if not exists customer_name text,
  add column if not exists customer_phone text,
  add column if not exists default_locale text not null default 'th' check (default_locale in ('th', 'en'));

-- Track a customer's own websites quickly
create index if not exists idx_generated_sites_customer_email on public.generated_sites (customer_email);
create index if not exists idx_generated_sites_default_locale on public.generated_sites (default_locale);
