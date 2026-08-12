-- Stripe fields for Digital Store checkout sessions.
-- Run after 20260808_2_store_orders.sql in the Dechasawat Supabase SQL Editor.

alter table public.store_orders
  add column if not exists stripe_session_id text,
  add column if not exists stripe_payment_intent text,
  add column if not exists paid_at timestamptz,
  add column if not exists download_url text not null default '',
  add column if not exists download_unlocked_at timestamptz;

create unique index if not exists store_orders_stripe_session_id_uidx
  on public.store_orders (stripe_session_id)
  where stripe_session_id is not null;

create index if not exists store_orders_stripe_payment_intent_idx
  on public.store_orders (stripe_payment_intent)
  where stripe_payment_intent is not null;
