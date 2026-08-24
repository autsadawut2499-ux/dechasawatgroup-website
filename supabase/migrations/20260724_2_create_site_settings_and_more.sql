-- SkyNine — Service items, site settings & contact messages
-- Run this once in your Supabase project's SQL Editor (after the portfolio
-- items migration has already been applied):
-- https://supabase.com/dashboard/project/_/sql/new
--
-- This migration wires up the remaining admin panel tabs to Supabase,
-- exactly like the Portfolio items table:
--   1. service_items      -> "จัดการเนื้อหา & การ์ด" > บริการ (Services cards)
--   2. site_settings      -> "ปรับแต่งเลย์เอาต์" (navbar/hero/section toggles/contact/footer)
--   3. contact_messages   -> "ข้อความติดต่อ" (contact form inbox)

create extension if not exists pgcrypto;

-- =========================================================
-- 1. service_items
-- =========================================================
create table if not exists public.service_items (
  id uuid primary key default gen_random_uuid(),
  icon text not null,
  title text not null,
  description text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_service_items_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_service_items_updated_at on public.service_items;
create trigger trg_service_items_updated_at
before update on public.service_items
for each row execute function public.set_service_items_updated_at();

alter table public.service_items enable row level security;

drop policy if exists "Public can view service items" on public.service_items;
create policy "Public can view service items"
on public.service_items for select
to anon, authenticated
using (true);

-- NOTE: same as portfolio_items — /admin only has a client-side password
-- gate (no real Supabase Auth), so writes are allowed for the anon/publishable
-- key too. Tighten to `to authenticated` on all three policies below if you
-- add real Supabase Auth later.
drop policy if exists "Public can insert service items" on public.service_items;
create policy "Public can insert service items"
on public.service_items for insert
to anon, authenticated
with check (true);

drop policy if exists "Public can update service items" on public.service_items;
create policy "Public can update service items"
on public.service_items for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Public can delete service items" on public.service_items;
create policy "Public can delete service items"
on public.service_items for delete
to anon, authenticated
using (true);

do $do$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'service_items'
  ) then
    alter publication supabase_realtime add table public.service_items;
  end if;
end$do$;

insert into public.service_items (icon, title, description, sort_order)
select * from (values
  ('code', 'Custom Web Development', 'พัฒนาเว็บไซต์และเว็บแอปพลิเคชันแบบ Custom ตอบโจทย์ธุรกิจเฉพาะทาง ด้วยเทคโนโลยีที่ทันสมัยและปลอดภัย', 0),
  ('layers', 'Platform Solutions', 'ออกแบบและพัฒนาแพลตฟอร์มออนไลน์ครบวงจร รองรับการขยายระบบและผู้ใช้งานจำนวนมากในอนาคต', 1),
  ('globe', 'Ready-to-use Websites', 'เว็บไซต์สำเร็จรูปดีไซน์สวยงาม พร้อมใช้งานได้ทันที เหมาะสำหรับธุรกิจที่ต้องการเริ่มต้นอย่างรวดเร็ว', 2),
  ('smartphone', 'Responsive UI/UX Design', 'ออกแบบประสบการณ์ผู้ใช้งานที่ลื่นไหล สวยงาม และใช้งานง่ายบนทุกอุปกรณ์', 3),
  ('server', 'Hosting & Maintenance', 'ดูแลระบบ Hosting และบำรุงรักษาเว็บไซต์อย่างต่อเนื่อง เพื่อความเสถียรและปลอดภัยสูงสุด', 4),
  ('lifebuoy', 'Consulting & Support', 'ให้คำปรึกษาด้านกลยุทธ์ดิจิทัล พร้อมทีมซัพพอร์ตที่พร้อมช่วยเหลือตลอดการใช้งาน', 5)
) as seed(icon, title, description, sort_order)
where not exists (select 1 from public.service_items);

-- =========================================================
-- 2. site_settings (singleton row storing navbar/hero/section
--    toggles & titles/contact/footer as JSONB)
-- =========================================================
create table if not exists public.site_settings (
  id smallint primary key default 1,
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint site_settings_singleton check (id = 1)
);

create or replace function public.set_site_settings_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
before update on public.site_settings
for each row execute function public.set_site_settings_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists "Public can view site settings" on public.site_settings;
create policy "Public can view site settings"
on public.site_settings for select
to anon, authenticated
using (true);

drop policy if exists "Public can insert site settings" on public.site_settings;
create policy "Public can insert site settings"
on public.site_settings for insert
to anon, authenticated
with check (true);

drop policy if exists "Public can update site settings" on public.site_settings;
create policy "Public can update site settings"
on public.site_settings for update
to anon, authenticated
using (true)
with check (true);

do $do$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'site_settings'
  ) then
    alter publication supabase_realtime add table public.site_settings;
  end if;
end$do$;

insert into public.site_settings (id, content)
select 1, $$
{
  "navbar": {
    "logoText": "Sky",
    "logoSubText": "Nine",
    "logoImageUrl": "",
    "links": [
      { "id": "nav_home", "label": "หน้าแรก", "href": "#home" },
      { "id": "nav_services", "label": "บริการ", "href": "#services" },
      { "id": "nav_portfolio", "label": "ผลงาน", "href": "#portfolio" },
      { "id": "nav_contact", "label": "ติดต่อเรา", "href": "#contact" }
    ],
    "ctaLabel": "เริ่มต้นโปรเจกต์"
  },
  "hero": {
    "enabled": true,
    "eyebrow": "Digital Platform & Web Development Studio",
    "title": "สร้างแพลตฟอร์มและเว็บไซต์ ที่ขับเคลื่อนธุรกิจของคุณให้ไปได้ไกลกว่าเดิม",
    "subtitle": "SkyNine พาร์ทเนอร์ด้านดิจิทัลของธุรกิจยุคใหม่",
    "description": "เราออกแบบและพัฒนาแพลตฟอร์มออนไลน์ เว็บไซต์ Custom และเว็บไซต์สำเร็จรูปคุณภาพสูง ด้วยดีไซน์ที่ทันสมัย ใช้งานง่าย และรองรับการเติบโตของธุรกิจในทุกขนาด",
    "primaryCta": "ปรึกษาโปรเจกต์ฟรี",
    "secondaryCta": "ดูผลงานของเรา",
    "stats": [
      { "id": "stat_1", "label": "โปรเจกต์ที่ส่งมอบ", "value": "120+" },
      { "id": "stat_2", "label": "ลูกค้าที่ไว้วางใจ", "value": "80+" },
      { "id": "stat_3", "label": "ปีประสบการณ์", "value": "8+" }
    ]
  },
  "services": {
    "enabled": true,
    "eyebrow": "Our Services",
    "title": "บริการของเรา",
    "subtitle": "ครบทุกโซลูชันดิจิทัล ตั้งแต่เริ่มต้นไอเดียจนถึงวันที่ธุรกิจเติบโต"
  },
  "portfolio": {
    "enabled": true,
    "eyebrow": "Our Work",
    "title": "ผลงาน & ลิงก์ที่น่าสนใจ",
    "subtitle": "ตัวอย่างผลงานและแพลตฟอร์มที่เราได้พัฒนาให้กับลูกค้า"
  },
  "contact": {
    "enabled": true,
    "eyebrow": "Get in touch",
    "title": "พร้อมเริ่มต้นโปรเจกต์กับเราหรือยัง?",
    "subtitle": "ทีมงานของเราพร้อมให้คำปรึกษาและออกแบบโซลูชันที่ตอบโจทย์ธุรกิจของคุณ",
    "description": "กรอกแบบฟอร์มด้านล่าง หรือติดต่อเราผ่านช่องทางที่สะดวก ทีมงานจะติดต่อกลับภายใน 24 ชั่วโมง",
    "email": "hello@dechasawatgroup.com",
    "phone": "02-123-4567",
    "address": "123 อาคารเดชะสวัสดิ์ ถนนสุขุมวิท กรุงเทพมหานคร 10110"
  },
  "footer": {
    "description": "SkyNine พัฒนาแพลตฟอร์มออนไลน์ เว็บไซต์ Custom และเว็บไซต์สำเร็จรูป ที่ช่วยให้ธุรกิจของคุณเติบโตในโลกดิจิทัล",
    "copyright": "© 2026 Dechasawat Group. Powered by SkyNine."
  }
}
$$::jsonb
where not exists (select 1 from public.site_settings);

-- =========================================================
-- 3. contact_messages (public contact form submissions)
-- =========================================================
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists "Public can view contact messages" on public.contact_messages;
create policy "Public can view contact messages"
on public.contact_messages for select
to anon, authenticated
using (true);

-- Anyone (including anonymous website visitors) must be able to submit the
-- public contact form.
drop policy if exists "Public can submit contact messages" on public.contact_messages;
create policy "Public can submit contact messages"
on public.contact_messages for insert
to anon, authenticated
with check (true);

drop policy if exists "Public can update contact messages" on public.contact_messages;
create policy "Public can update contact messages"
on public.contact_messages for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Public can delete contact messages" on public.contact_messages;
create policy "Public can delete contact messages"
on public.contact_messages for delete
to anon, authenticated
using (true);

do $do$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'contact_messages'
  ) then
    alter publication supabase_realtime add table public.contact_messages;
  end if;
end$do$;
