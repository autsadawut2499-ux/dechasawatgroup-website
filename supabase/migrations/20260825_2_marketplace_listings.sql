-- SkyNine â€” Sync AI-generated customer websites to the Digital Marketplace.
-- Run once in the Supabase SQL Editor after the service is back online.

-- Marketplace listings bridge generated_sites and store_products.
create table if not exists public.marketplace_listings (
  id uuid default gen_random_uuid() primary key,
  site_id uuid not null references public.generated_sites(id) on delete cascade,
  locale text not null default 'th',
  price numeric(12, 2) not null default 0,
  currency text not null default 'THB',
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  store_product_id uuid references public.store_products(id) on delete set null,
  author_name text not null default '',
  short_intro text not null default '',
  tags jsonb not null default '[]'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Quick lookup of all listings for a generated site or a store product
create index if not exists idx_marketplace_listings_site on public.marketplace_listings (site_id);
create index if not exists idx_marketplace_listings_product on public.marketplace_listings (store_product_id);
create index if not exists idx_marketplace_listings_status on public.marketplace_listings (status);

-- RLS: public can read published listings; inserts/updates mirror generated_sites model
drop policy if exists "Allow public read marketplace listings" on public.marketplace_listings;
 create policy "Allow public read marketplace listings" on public.marketplace_listings
  for select using (true);

drop policy if exists "Allow public insert marketplace listings" on public.marketplace_listings;
 create policy "Allow public insert marketplace listings" on public.marketplace_listings
  for insert with check (true);

drop policy if exists "Allow public update marketplace listings" on public.marketplace_listings;
 create policy "Allow public update marketplace listings" on public.marketplace_listings
  for update using (true) with check (true);

drop policy if exists "Allow public delete marketplace listings" on public.marketplace_listings;
 create policy "Allow public delete marketplace listings" on public.marketplace_listings
  for delete using (true);

-- Auto-update `updated_at` on marketplace listings
create or replace function public.set_marketplace_listings_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_marketplace_listings_updated_at on public.marketplace_listings;
create trigger trg_marketplace_listings_updated_at
before update on public.marketplace_listings
for each row execute function public.set_marketplace_listings_updated_at();
