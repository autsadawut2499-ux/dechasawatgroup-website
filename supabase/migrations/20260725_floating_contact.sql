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
