-- Token quota system for AI generation & chat editing
-- Run in Supabase SQL Editor after previous migrations

create extension if not exists pgcrypto;

-- 1. token_plans: AI-token packages
-- =========================================================
create table if not exists public.token_plans (
  plan_id text primary key,
  name text not null,
  price_thb integer not null,
  tokens integer not null,
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. users: tied to phone/email for future multi-site management
-- =========================================================
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  phone text unique,
  email text,
  name text,
  plan_id text references public.token_plans(plan_id),
  tokens_quota integer,
  tokens_used integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. generated_sites: add token quota columns
-- =========================================================
alter table public.generated_sites
  add column if not exists tokens_quota integer,
  add column if not exists tokens_used integer not null default 0;

-- 4. seed token plans
-- =========================================================
insert into public.token_plans (plan_id, name, price_thb, tokens, description)
values
  ('starter','แพ็กเกจเริ่มต้น',299,25000,'เหมาะสำหรับผู้เริ่มต้นหรือทดลองสร้างเว็บขนาดเล็ก'),
  ('standard','แพ็กเกจยอดนิยม',499,50000,'เหมาะสำหรับทำเว็บธุรกิจและแก้ไขหน้าเว็บทั่วไป'),
  ('pro','แพ็กเกจจัดเต็ม',999,100000,'เหมาะสำหรับใช้งานหนัก สร้างและแก้ไขเว็บต่อเนื่อง')
on conflict (plan_id) do nothing;

-- 5. RLS
-- =========================================================
alter table public.token_plans enable row level security;
alter table public.users enable row level security;

drop policy if exists "Public can view token plans" on public.token_plans;
create policy "Public can view token plans"
on public.token_plans for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can manage users" on public.users;
create policy "Public can manage users"
on public.users for all
  to anon, authenticated
  using (true)
  with check (true);
