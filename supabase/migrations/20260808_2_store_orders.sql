-- Digital Store orders (checkout requests + admin LINE notify)
-- Run after 20260808_store_products.sql

create extension if not exists pgcrypto;

create table if not exists public.store_orders (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.store_products(id) on delete set null,
  product_slug text not null default '',
  product_name text not null default '',
  product_price numeric(12, 2) not null default 0,
  is_free boolean not null default false,
  customer_name text not null,
  customer_email text not null default '',
  customer_phone text not null default '',
  customer_note text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'cancelled', 'fulfilled')),
  line_notified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists store_orders_created_at_idx
  on public.store_orders (created_at desc);
create index if not exists store_orders_status_idx
  on public.store_orders (status);

create or replace function public.set_store_orders_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_store_orders_updated_at on public.store_orders;
create trigger trg_store_orders_updated_at
before update on public.store_orders
for each row execute function public.set_store_orders_updated_at();

alter table public.store_orders enable row level security;

drop policy if exists "Public can insert store orders" on public.store_orders;
create policy "Public can insert store orders"
on public.store_orders for insert
to anon, authenticated
with check (true);

drop policy if exists "Public can view store orders" on public.store_orders;
create policy "Public can view store orders"
on public.store_orders for select
to anon, authenticated
using (true);

drop policy if exists "Public can update store orders" on public.store_orders;
create policy "Public can update store orders"
on public.store_orders for update
to anon, authenticated
using (true)
with check (true);
