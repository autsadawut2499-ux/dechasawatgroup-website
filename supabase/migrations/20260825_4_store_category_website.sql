-- SkyNine — Allow "website" category in store_products for AI-generated customer sites.
-- Run once in the Supabase SQL Editor after 20260825_2_marketplace_listings.sql.

alter table public.store_products
  drop constraint if exists store_products_category_check;

alter table public.store_products
  add constraint store_products_category_check
  check (category in ('web_app', 'plugin', 'tool', 'pwa', 'website'));
