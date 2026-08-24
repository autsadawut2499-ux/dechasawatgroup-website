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
