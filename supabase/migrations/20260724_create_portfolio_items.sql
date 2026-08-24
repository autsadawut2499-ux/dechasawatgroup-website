-- Dechasawatgroup — Portfolio items table
-- Run this once in your Supabase project's SQL Editor:
-- https://supabase.com/dashboard/project/pomjpwwpcaolgolueybk/sql/new

create extension if not exists pgcrypto;

create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  description text not null,
  image_url text not null,
  link text default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_portfolio_items_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_portfolio_items_updated_at on public.portfolio_items;
create trigger trg_portfolio_items_updated_at
before update on public.portfolio_items
for each row execute function public.set_portfolio_items_updated_at();

-- Row Level Security
alter table public.portfolio_items enable row level security;

drop policy if exists "Public can view portfolio items" on public.portfolio_items;
create policy "Public can view portfolio items"
on public.portfolio_items for select
to anon, authenticated
using (true);

-- NOTE: The admin dashboard in this project only uses a simple client-side
-- password gate (no real Supabase Auth), so writes must be allowed for the
-- anon/publishable key too. If you later add real Supabase Auth for /admin,
-- change `to anon, authenticated` to `to authenticated` on the three
-- policies below to lock writes down to signed-in users only.
drop policy if exists "Public can insert portfolio items" on public.portfolio_items;
create policy "Public can insert portfolio items"
on public.portfolio_items for insert
to anon, authenticated
with check (true);

drop policy if exists "Public can update portfolio items" on public.portfolio_items;
create policy "Public can update portfolio items"
on public.portfolio_items for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Public can delete portfolio items" on public.portfolio_items;
create policy "Public can delete portfolio items"
on public.portfolio_items for delete
to anon, authenticated
using (true);

-- Enable realtime change notifications for this table
do $do$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'portfolio_items'
  ) then
    alter publication supabase_realtime add table public.portfolio_items;
  end if;
end$do$;

-- Seed with the existing demo portfolio items (safe to run once)
insert into public.portfolio_items (title, category, description, image_url, link, sort_order)
select * from (values
  ('E-commerce Platform', 'Platform', 'ระบบร้านค้าออนไลน์ครบวงจร รองรับการชำระเงินและจัดการสต็อกสินค้า', 'https://images.unsplash.com/photo-1557821552-17105176677c?q=80&w=1200&auto=format&fit=crop', '#', 0),
  ('Corporate Website', 'Website', 'เว็บไซต์องค์กรดีไซน์ทันสมัย สื่อสารแบรนด์ได้อย่างมืออาชีพ', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&auto=format&fit=crop', '#', 1),
  ('Booking & Reservation App', 'Platform', 'แพลตฟอร์มจองคิวออนไลน์ พร้อมระบบแจ้งเตือนแบบเรียลไทม์', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop', '#', 2),
  ('Ready-to-use Landing Page', 'Ready-to-use', 'เทมเพลตเว็บไซต์สำเร็จรูป ปรับแต่งได้รวดเร็ว เหมาะกับธุรกิจ SME', 'https://images.unsplash.com/photo-1522542550221-31fd19575a2d?q=80&w=1200&auto=format&fit=crop', '#', 3)
) as seed(title, category, description, image_url, link, sort_order)
where not exists (select 1 from public.portfolio_items);
