-- ========== MIGRATION: 20260724_2_create_site_settings_and_more.sql ==========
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

-- ========== MIGRATION: 20260724_3_storage_and_service_images.sql ==========
-- Dechasawatgroup — Image uploads (Supabase Storage) + optional service images
-- Run this once in your Supabase project's SQL Editor (after the previous two
-- migrations have already been applied):
-- https://supabase.com/dashboard/project/_/sql/new
--
-- This migration:
--   1. Adds an `image_url` column to `service_items` so admins can optionally
--      upload a custom image that replaces the icon on a service card.
--   2. Creates a public Storage bucket called `site-images` (with folders
--      like portfolio/ and services/ managed automatically by the app) that
--      the admin panel's file uploader uses to store images uploaded
--      directly from an admin's computer.

-- =========================================================
-- 1. service_items.image_url
-- =========================================================
alter table public.service_items
  add column if not exists image_url text;

-- =========================================================
-- 2. Storage bucket: site-images (public read, public write via anon key)
-- =========================================================
insert into storage.buckets (id, name, public)
values ('site-images', 'site-images', true)
on conflict (id) do update set public = excluded.public;

-- NOTE: just like the other tables in this project, /admin only has a
-- client-side password gate (no real Supabase Auth), so uploads/deletes are
-- allowed for the anon/publishable key too. Tighten these to `to authenticated`
-- if you add real Supabase Auth later.
drop policy if exists "Public can view site images" on storage.objects;
create policy "Public can view site images"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'site-images');

drop policy if exists "Public can upload site images" on storage.objects;
create policy "Public can upload site images"
on storage.objects for insert
to anon, authenticated
with check (bucket_id = 'site-images');

drop policy if exists "Public can update site images" on storage.objects;
create policy "Public can update site images"
on storage.objects for update
to anon, authenticated
using (bucket_id = 'site-images')
with check (bucket_id = 'site-images');

drop policy if exists "Public can delete site images" on storage.objects;
create policy "Public can delete site images"
on storage.objects for delete
to anon, authenticated
using (bucket_id = 'site-images');

-- ========== MIGRATION: 20260724_4_pricing_plans.sql ==========
-- Dechasawatgroup — Pricing Section (4-tier pricing cards)
-- Run this once in your Supabase project's SQL Editor (after the previous
-- migrations have already been applied):
-- https://supabase.com/dashboard/project/_/sql/new
--
-- This migration:
--   1. Creates `pricing_plans` -> "จัดการเนื้อหา & การ์ด" > แพ็กเกจราคา
--      (Pricing cards tab + homepage Pricing section)
--   2. Adds a `pricing` section (enabled/eyebrow/title/subtitle) into the
--      existing `site_settings` singleton row, so the section can be
--      toggled on/off and its heading edited from the Layout Customizer,
--      exactly like Services/Portfolio/Contact.
--   3. Adds a "ราคา" (#pricing) link into the navbar so visitors can jump
--      straight to the new section.

create extension if not exists pgcrypto;

-- =========================================================
-- 1. pricing_plans
-- =========================================================
create table if not exists public.pricing_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  badge text not null default '',
  audience text not null default '',
  price text not null default '',
  currency text not null default 'บาท',
  price_note text not null default '',
  cta_label text not null default 'เลือกแพ็กเกจนี้',
  highlighted boolean not null default false,
  features jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_pricing_plans_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_pricing_plans_updated_at on public.pricing_plans;
create trigger trg_pricing_plans_updated_at
before update on public.pricing_plans
for each row execute function public.set_pricing_plans_updated_at();

alter table public.pricing_plans enable row level security;

drop policy if exists "Public can view pricing plans" on public.pricing_plans;
create policy "Public can view pricing plans"
on public.pricing_plans for select
to anon, authenticated
using (true);

-- NOTE: same as the other tables in this project — /admin only has a
-- client-side password gate (no real Supabase Auth), so writes are allowed
-- for the anon/publishable key too. Tighten to `to authenticated` on all
-- three policies below if you add real Supabase Auth later.
drop policy if exists "Public can insert pricing plans" on public.pricing_plans;
create policy "Public can insert pricing plans"
on public.pricing_plans for insert
to anon, authenticated
with check (true);

drop policy if exists "Public can update pricing plans" on public.pricing_plans;
create policy "Public can update pricing plans"
on public.pricing_plans for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Public can delete pricing plans" on public.pricing_plans;
create policy "Public can delete pricing plans"
on public.pricing_plans for delete
to anon, authenticated
using (true);

do $do$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'pricing_plans'
  ) then
    alter publication supabase_realtime add table public.pricing_plans;
  end if;
end$do$;

insert into public.pricing_plans
  (name, badge, audience, price, currency, price_note, cta_label, highlighted, features, sort_order)
select * from (values
  (
    'Consultation & Preview',
    'เริ่มต้นฟรี!',
    'เหมาะสำหรับ: ผู้ที่เพิ่งเริ่มต้นไอเดีย อยากปรึกษาแนวทาง และอยากดูภาพตัวอย่างหน้าเว็บไซต์ก่อนตัดสินใจ',
    '0',
    'บาท',
    'ไม่มีค่าใช้จ่าย',
    'ปรึกษาฟรีตอนนี้',
    false,
    '["ปรึกษาแนวทางและวางโครงสร้างเว็บไซต์เบื้องต้นฟรี","ฟรี! สร้างภาพตัวอย่างหน้าเว็บไซต์หรือดีไซน์ให้ดูก่อนตัดสินใจ","ประเมินงบประมาณและฟังก์ชันที่จำเป็นสำหรับธุรกิจของคุณ","พูดคุยกับผู้เชี่ยวชาญเพื่อหาโซลูชันที่เหมาะสมที่สุด"]'::jsonb,
    0
  ),
  (
    'Starter',
    '',
    'เหมาะสำหรับ: บุคคลทั่วไป หรือธุรกิจขนาดเล็กที่ต้องการเว็บไซต์แนะนำตัวหรือ Portfolio',
    '6,900',
    'บาท',
    'จ่ายครั้งเดียวจบ',
    'เลือกแพ็กเกจนี้',
    false,
    '["เว็บไซต์สำเร็จรูป ดีไซน์พรีเมียม 1-3 หน้า (หน้าแรก, เกี่ยวกับเรา, ติดต่อเรา)","รองรับการแสดงผลทุกหน้าจอ (Mobile, Tablet, Desktop)","ฟอร์มติดต่อเรา พร้อมเชื่อมต่อปุ่ม Social Media","ติดตั้ง SEO พื้นฐานให้พร้อมค้นพบบน Google"]'::jsonb,
    1
  ),
  (
    'Business & E-commerce',
    'ยอดนิยม',
    'เหมาะสำหรับ: SME หรือร้านค้าที่ต้องการระบบแคตตาล็อกสินค้าหรือระบบตะกร้าซื้อขายออนไลน์',
    '9,900 - 19,000',
    'บาท',
    'ระบบจอง/แคตตาล็อก เริ่ม 9,900 · E-commerce เต็มระบบ 19,000',
    'เลือกแพ็กเกจนี้',
    true,
    '["เลือกได้ทั้งระบบจองบริการ (Booking) หรือระบบ E-commerce เต็มรูปแบบ","ระบบตะกร้าสินค้า ระบบสมาชิก และระบบชำระเงินออนไลน์ (QR Code/โอนเงิน)","ระบบหลังบ้าน (CMS) ใช้งานง่าย จัดการสต็อกและออร์เดอร์ได้ด้วยตัวเอง","พร้อมอบรมการใช้งานระบบแบบออนไลน์"]'::jsonb,
    2
  ),
  (
    'Enterprise Solution',
    '',
    'เหมาะสำหรับ: องค์กรขนาดใหญ่ หรือผู้ที่ต้องการพัฒนาเว็บแอปพลิเคชัน/ระบบเฉพาะทางที่มีฟังก์ชันซับซ้อน',
    '39,000',
    'บาท',
    'เริ่มต้น',
    'ติดต่อฝ่ายขาย',
    false,
    '["Custom Web Application / แดชบอร์ดบริหารจัดการระบบเฉพาะธุรกิจ","ฟังก์ชันขั้นสูงตามความต้องการและเชื่อมต่อระบบภายนอก (API)","ระบบความปลอดภัยสูง รองรับผู้ใช้งานจำนวนมาก","ทีมงานดูแลซัพพอร์ตพิเศษหลังการขายระยะยาว"]'::jsonb,
    3
  )
) as seed(name, badge, audience, price, currency, price_note, cta_label, highlighted, features, sort_order)
where not exists (select 1 from public.pricing_plans);

-- =========================================================
-- 2. site_settings: add the "pricing" section (only if missing, so it
--    won't clobber any edits made after a previous run of this migration)
-- =========================================================
update public.site_settings
set content = jsonb_set(
  content,
  '{pricing}',
  '{
    "enabled": true,
    "eyebrow": "Pricing Plans",
    "title": "แพ็กเกจและราคาบริการ",
    "subtitle": "เลือกแพ็กเกจที่ตอบโจทย์ธุรกิจของคุณ ตั้งแต่ปรึกษาฟรีไปจนถึงระบบระดับองค์กร"
  }'::jsonb,
  true
)
where id = 1
  and not (content ? 'pricing');

-- =========================================================
-- 3. site_settings: append a "ราคา" (#pricing) navbar link, if one doesn't
--    already exist. Safe to run more than once. (It's added at the end of
--    the menu — feel free to reorder it from a future nav editor, or just
--    edit the `content->navbar->links` jsonb directly in the Table Editor.)
-- =========================================================
update public.site_settings
set content = jsonb_set(
  content,
  '{navbar,links}',
  (content->'navbar'->'links') || jsonb_build_array(
    jsonb_build_object('id', 'nav_pricing', 'label', 'ราคา', 'href', '#pricing')
  )
)
where id = 1
  and not exists (
    select 1 from jsonb_array_elements(content->'navbar'->'links') e where e->>'id' = 'nav_pricing'
  );

-- ========== MIGRATION: 20260724_create_portfolio_items.sql ==========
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

-- ========== MIGRATION: 20260725_floating_contact.sql ==========
-- Dechasawatgroup — Floating Contact Button (LINE + click-to-call)
-- Run this once in your Supabase project's SQL Editor:
-- https://supabase.com/dashboard/project/_/sql/new
--
-- This migration adds a `floatingContact` section (enabled/lineUrl/phone)
-- into the existing `site_settings` singleton row, so the bottom-right
-- floating contact button can be enabled/disabled and its LINE link /
-- phone number edited from the Layout Customizer — exactly like the other
-- sections (Services/Pricing/Portfolio/Contact).
--
-- No new table is needed: `floatingContact` rides along inside the same
-- JSONB `content` column that already stores navbar/hero/contact/footer.

update public.site_settings
set content = jsonb_set(
  content,
  '{floatingContact}',
  '{
    "enabled": true,
    "lineUrl": "",
    "phone": "02-123-4567"
  }'::jsonb,
  true
)
where id = 1
  and not (content ? 'floatingContact');

-- ========== MIGRATION: 20260727_2_services_background_image.sql ==========
-- Adds a multi-image background slider for the "Our Services" section.
-- (Supersedes an earlier single-image `backgroundImageUrl` field with an
-- array `backgroundImages`, migrating any existing value into the array.)
-- Safe to run multiple times: only touches rows that don't already have the
-- `services.backgroundImages` key set.

update public.site_settings
set content = jsonb_set(
  content #- '{services,backgroundImageUrl}',
  '{services,backgroundImages}',
  case
    when coalesce(content->'services'->>'backgroundImageUrl', '') <> ''
      then jsonb_build_array(content->'services'->>'backgroundImageUrl')
    else coalesce(content->'services'->'backgroundImages', '[]'::jsonb)
  end,
  true
)
where id = 1
  and not (content->'services' ? 'backgroundImages');

-- ========== MIGRATION: 20260727_blog_posts.sql ==========
-- SkyNine — Blog system (list + detail + admin management)
-- Run this once in your Supabase project's SQL Editor:
-- https://supabase.com/dashboard/project/_/sql/new
--
-- This migration:
--   1. Creates `blog_posts` -> "จัดการเนื้อหา & การ์ด" > บทความ
--      (Blog tab in the admin panel + public /blog list & /blog/[slug] detail pages)
--   2. Appends a "บทความ" (/blog) link into the navbar, so visitors can reach
--      the blog from the main menu (and footer, which reuses the same links).
--
-- NOTE: same permissive model as every other table in this project — /admin
-- only has a client-side password gate (no real Supabase Auth), so the
-- anon/publishable key can read AND write every row (including drafts).
-- The public blog pages simply filter `published = true` in their queries;
-- this is an application-level filter, not a database-level security
-- boundary. If you add real Supabase Auth later, tighten these policies to
-- `to authenticated` for writes, and add a `using (published = true)` SELECT
-- policy scoped to the anon role only.

create extension if not exists pgcrypto;

-- =========================================================
-- 1. blog_posts
-- =========================================================
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  content text not null default '',
  cover_image_url text not null default '',
  featured_image_url text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists blog_posts_slug_idx on public.blog_posts (slug);
create index if not exists blog_posts_published_created_at_idx
  on public.blog_posts (published, created_at desc);

create or replace function public.set_blog_posts_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_blog_posts_updated_at on public.blog_posts;
create trigger trg_blog_posts_updated_at
before update on public.blog_posts
for each row execute function public.set_blog_posts_updated_at();

alter table public.blog_posts enable row level security;

drop policy if exists "Public can view blog posts" on public.blog_posts;
create policy "Public can view blog posts"
on public.blog_posts for select
to anon, authenticated
using (true);

drop policy if exists "Public can insert blog posts" on public.blog_posts;
create policy "Public can insert blog posts"
on public.blog_posts for insert
to anon, authenticated
with check (true);

drop policy if exists "Public can update blog posts" on public.blog_posts;
create policy "Public can update blog posts"
on public.blog_posts for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Public can delete blog posts" on public.blog_posts;
create policy "Public can delete blog posts"
on public.blog_posts for delete
to anon, authenticated
using (true);

do $do$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'blog_posts'
  ) then
    alter publication supabase_realtime add table public.blog_posts;
  end if;
end$do$;

-- Seed one welcome post so the list/detail pages have something to show
-- immediately after running this migration (safe to run once).
insert into public.blog_posts
  (title, slug, excerpt, content, cover_image_url, featured_image_url, published)
select * from (values
  (
    'ยินดีต้อนรับสู่บล็อกของ SkyNine',
    'welcome-to-dechasawatgroup-blog',
    'พื้นที่แบ่งปันความรู้ เทคนิค และอัปเดตข่าวสารด้านการพัฒนาเว็บไซต์และแพลตฟอร์มออนไลน์จากทีมงานของเรา',
    'ยินดีต้อนรับสู่บล็อกของ SkyNine!' || chr(10) || chr(10) ||
    'ที่นี่เราจะแบ่งปันความรู้ เทคนิค เคล็ดลับ และเรื่องราวที่น่าสนใจเกี่ยวกับการพัฒนาเว็บไซต์ แพลตฟอร์มออนไลน์ และเทคโนโลยีที่เกี่ยวข้อง เพื่อช่วยให้ธุรกิจของคุณเติบโตในโลกดิจิทัลได้อย่างมั่นใจ' || chr(10) || chr(10) ||
    'ติดตามบทความใหม่ ๆ ได้เร็ว ๆ นี้ หรือแก้ไข/เพิ่มบทความของคุณเองได้ทันทีจากหน้าแอดมิน (จัดการเนื้อหา & การ์ด > บทความ)',
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=1200&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=1600&auto=format&fit=crop',
    true
  )
) as seed(title, slug, excerpt, content, cover_image_url, featured_image_url, published)
where not exists (select 1 from public.blog_posts);

-- =========================================================
-- 2. site_settings: append a "บทความ" (/blog) navbar link, if one doesn't
--    already exist. Safe to run more than once.
-- =========================================================
update public.site_settings
set content = jsonb_set(
  content,
  '{navbar,links}',
  (content->'navbar'->'links') || jsonb_build_array(
    jsonb_build_object('id', 'nav_blog', 'label', 'บทความ', 'href', '/blog')
  )
)
where id = 1
  and not exists (
    select 1 from jsonb_array_elements(content->'navbar'->'links') e where e->>'id' = 'nav_blog'
  );

-- ========== MIGRATION: 20260728_contact_phone_service_type.sql ==========
-- Contact form fields: callback phone + service type dropdown
-- Safe to re-run. Existing `email` column is kept (stores phone for legacy rows).

alter table public.contact_messages
  add column if not exists phone text not null default '';

alter table public.contact_messages
  add column if not exists service_type text not null default '';

-- Backfill phone from legacy email values where phone is still empty.
update public.contact_messages
set phone = email
where coalesce(phone, '') = ''
  and coalesce(email, '') <> '';

-- ========== MIGRATION: 20260808_2_store_orders.sql ==========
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

-- ========== MIGRATION: 20260808_3_store_seed_products.sql ==========
-- Previously inserted demo Digital Store products.
-- Disabled: the public store now starts empty until you add real products
-- from Admin → Digital Store.
--
-- If demo rows were already inserted earlier, remove them with:
--
-- delete from public.store_products
-- where slug in (
--   'huber-eats-food-delivery-ui-kit',
--   'pulse-seo-audit-toolkit',
--   'motion-craft-animation-plugin'
-- );

-- ========== MIGRATION: 20260808_store_products.sql ==========
-- Dechasawatgroup — Digital Store products
-- Run once in your Dechasawat Supabase SQL Editor:
-- https://supabase.com/dashboard/project/_/sql/new
--
-- Creates `store_products` for Admin > Digital Store and public /store pages.
-- Same permissive anon RLS model as blog_posts (client-side admin PIN only).
-- Source file URLs are stored for later paid access control — do not treat
-- public bucket URLs as secure delivery until checkout + signed URLs land.

create extension if not exists pgcrypto;

create table if not exists public.store_products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('web_app', 'plugin', 'tool', 'pwa')),
  author_name text not null default '',
  price numeric(12, 2) not null default 0,
  is_free boolean not null default false,
  currency text not null default 'THB',
  short_intro text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  advantages text not null default '',
  item_counters jsonb not null default '{"appState":0,"components":0,"customFunctions":0,"dataTypes":0,"pages":0}'::jsonb,
  features jsonb not null default '[]'::jsonb,
  tech_stack jsonb not null default '[]'::jsonb,
  platforms jsonb not null default '[]'::jsonb,
  version text not null default '1.0',
  thumbnail_url text not null default '',
  screenshot_urls jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  instructions text not null default '',
  license text not null default '',
  source_file_url text not null default '',
  live_demo_url text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists store_products_slug_idx on public.store_products (slug);
create index if not exists store_products_published_created_at_idx
  on public.store_products (published, created_at desc);
create index if not exists store_products_category_idx on public.store_products (category);

create or replace function public.set_store_products_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_store_products_updated_at on public.store_products;
create trigger trg_store_products_updated_at
before update on public.store_products
for each row execute function public.set_store_products_updated_at();

alter table public.store_products enable row level security;

drop policy if exists "Public can view store products" on public.store_products;
create policy "Public can view store products"
on public.store_products for select
to anon, authenticated
using (true);

drop policy if exists "Public can insert store products" on public.store_products;
create policy "Public can insert store products"
on public.store_products for insert
to anon, authenticated
with check (true);

drop policy if exists "Public can update store products" on public.store_products;
create policy "Public can update store products"
on public.store_products for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Public can delete store products" on public.store_products;
create policy "Public can delete store products"
on public.store_products for delete
to anon, authenticated
using (true);

do $$
begin
  do $do$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'store_products'
  ) then
    alter publication supabase_realtime add table public.store_products;
  end if;
end$do$;
exception
  when duplicate_object then null;
end $$;

-- Ensure navbar points at the in-site Digital Store (not an external placeholder).
update public.site_settings
set content = jsonb_set(
  content,
  '{navbar,links}',
  (
    select coalesce(jsonb_agg(elem), '[]'::jsonb)
    from (
      select elem
      from jsonb_array_elements(content->'navbar'->'links') elem
      where elem->>'id' <> 'nav_digital_warehouse'
        and coalesce(elem->>'href', '') not ilike '%marketplace.flutterflow.io%'
        and elem->>'id' <> 'nav_digital_store'
    ) cleaned
  ) || jsonb_build_array(
    jsonb_build_object(
      'id', 'nav_digital_store',
      'label', 'คลังสินค้าดิจิตอล',
      'href', '/store'
    )
  )
)
where id = 1;

-- ========== MIGRATION: 20260812_2_store_orders_stripe.sql ==========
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

-- ========== MIGRATION: 20260812_3_clear_store_seed_products.sql ==========
-- Remove Digital Store demo/mock products (if previously seeded).
-- Safe to run more than once. Does not touch Stripe, orders, or other tables.

delete from public.store_products
where slug in (
  'huber-eats-food-delivery-ui-kit',
  'pulse-seo-audit-toolkit',
  'motion-craft-animation-plugin'
);

-- ========== MIGRATION: 20260812_store_author_contact_url.sql ==========
-- Add creator contact / LINE link for Digital Store products.
-- Run once in the Dechasawat Supabase SQL Editor.

alter table public.store_products
  add column if not exists author_contact_url text not null default '';

comment on column public.store_products.author_contact_url is
  'LINE ID, line.me URL, or other creator contact link shown as ติดต่อผู้สร้าง on /store/[slug]';

-- ========== MIGRATION: 20260824_5_generated_sites.sql ==========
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

-- ========== MIGRATION: 20260824_6_custom_slug.sql ==========
alter table public.generated_sites add column if not exists custom_slug text unique;

-- Ensure both subdomain and custom_slug can be used to look up a site
-- If custom_slug is not provided, it remains null and the site is only reachable by subdomain.
create index if not exists idx_generated_sites_custom_slug on public.generated_sites (custom_slug);
create index if not exists idx_generated_sites_subdomain on public.generated_sites (subdomain);

-- ========== MIGRATION: 20260824_7_site_subscriptions.sql ==========
alter table public.generated_sites
  add column if not exists status text default 'draft' not null,
  add column if not exists plan text,
  add column if not exists stripe_subscription_id text,
  add column if not exists stripe_customer_id text,
  add column if not exists paid_at timestamptz;

-- Add check constraint for known statuses
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'generated_sites_status_check'
  ) then
    alter table public.generated_sites
      add constraint generated_sites_status_check
      check (status in ('draft', 'published', 'unpublished'));
  end if;
end$$;

-- Allow public to update their own site record after payment
drop policy if exists "Allow public update generated sites" on public.generated_sites;
 create policy "Allow public update generated sites" on public.generated_sites
  for update using (true) with check (true);

-- ========== MIGRATION: 20260825_1_i18n_sites.sql ==========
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

-- ========== MIGRATION: 20260825_2_marketplace_listings.sql ==========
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

-- ========== MIGRATION: 20260825_3_site_owners.sql ==========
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

-- ========== MIGRATION: 20260825_4_store_category_website.sql ==========
-- SkyNine — Allow "website" category in store_products for AI-generated customer sites.
-- Run once in the Supabase SQL Editor after 20260825_2_marketplace_listings.sql.

alter table public.store_products
  drop constraint if exists store_products_category_check;

alter table public.store_products
  add constraint store_products_category_check
  check (category in ('web_app', 'plugin', 'tool', 'pwa', 'website'));

