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
