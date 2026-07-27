# Dechasawatgroup — Website & Admin Dashboard

A Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion website for
**Dechasawatgroup**, a digital agency offering custom web development, online
platform solutions, and ready-to-use websites.

Design language: light mode, minimal/clean/modern/professional, off-white
background, dark gray text, vibrant blue + soft purple accents, with smooth
scroll-reveal, hover, and floating animations throughout.

## Features

### Public website (`/`)
- Animated sticky navbar + footer, editable from the admin panel
- Hero section with floating icon showcase and stats
- Services grid (6 default services, fully manageable)
- **Pricing section** — a 4-tier pricing table (`components/home/Pricing.tsx`)
  with a distinct luxury dark theme (charcoal/navy background, brushed-gold
  accents) that stands apart from the rest of the light-mode site. Fully
  manageable from the admin panel, backed by Supabase (table `pricing_plans`)
- Dynamic portfolio/link hub with category filters and a detail modal
- Contact form that stores submissions for the admin inbox
- **Floating contact button** (`components/layout/FloatingContactButton.tsx`) —
  expandable action button pinned to the bottom-right corner. One tap expands
  it into a LINE chat link and a click-to-call phone button. Both links (and
  the on/off toggle) are pulled live from Supabase, never hardcoded
- **Blog** (`/blog` list + `/blog/[slug]` detail, `components/blog/`) — a
  cover-image/title/excerpt card grid and a full article page with a large
  featured image up top. Backed by Supabase (table `blog_posts`), with
  per-post metadata/Open Graph tags and `BlogPosting` JSON-LD for SEO, and
  included in `sitemap.xml`

### Admin dashboard (`/admin`)
- Basic password-protected login (`/admin/login`)
- Overview page with live stats
- **Content & Card Manager** (`/admin/content`): add / edit / delete / drag-to-reorder
  service, pricing, and portfolio cards, plus a **Blog** tab (add/edit/delete
  posts, no drag-reorder — sorted by newest first) in real time. All four tabs
  are backed by **Supabase** (tables `service_items`, `pricing_plans`,
  `portfolio_items`, and `blog_posts`) with realtime subscriptions — changes
  made by any admin appear instantly on the public site, in every open tab.
  The pricing tab lets you edit each plan's name, badge, audience, price,
  price note, CTA label, "highlighted" flag, and its list of feature bullets.
  The blog tab lets you set a title (auto-generates a URL slug you can
  override), short excerpt, full article body, a cover image (list card) and
  an optional larger featured image (detail page hero — falls back to the
  cover image), and a published/draft toggle. Images are uploaded directly
  from your computer to **Supabase Storage** (no external image URLs needed)
  with drag-and-drop, replace, and delete support — see
  [Image uploads](#image-uploads-supabase-storage) below
- **Layout Customizer** (`/admin/layout-customizer`): toggle sections on/off and edit
  navbar/logo, hero, section titles, contact info, footer text, and the
  floating contact button's LINE link/phone number. Backed by Supabase
  (table `site_settings`, a single JSON row) with realtime sync
- **Messages** (`/admin/messages`): inbox for contact form submissions, backed by
  Supabase (table `contact_messages`)

Every piece of admin-editable content is stored in Supabase and synced in
realtime across tabs/devices. If the Supabase env vars are ever missing, the
whole app automatically falls back to `localStorage` via Zustand
(`zustand/middleware persist`) instead, so it never breaks — you'll just see
amber "Local Storage" badges in the admin panel instead of green "Supabase
(เรียลไทม์)" ones.

## Getting started

```bash
npm install
npm run dev
```

The app is pinned to run on **port 3006** (see `scripts.dev` / `scripts.start`
in `package.json`) so it won't collide with other projects left running on
the default port 3000 (or other fixed ports like 3002). Then open
[http://localhost:3006](http://localhost:3006) for the public site and
[http://localhost:3006/admin](http://localhost:3006/admin) for the admin
dashboard.

Copy `.env.example` to `.env.local` to customize the admin PIN code:

```bash
cp .env.example .env.local
```

Default admin PIN: `501499` (6 digits, entered via the boxed PIN input on
`/admin/login`). Change `NEXT_PUBLIC_ADMIN_PIN` in `.env.local` before
deploying anywhere public.

## Project structure

```
app/
  page.tsx                 Public homepage (+ homepage metadata)
  layout.tsx                Root layout (fonts, sitewide metadata/viewport)
  icon.tsx                  Generated favicon (next/og)
  opengraph-image.tsx       Generated Open Graph/Twitter image (next/og)
  sitemap.ts                /sitemap.xml (includes every published blog post)
  robots.ts                 /robots.txt
  blog/
    page.tsx                Blog list (metadata + client grid)
    [slug]/page.tsx         Blog detail (generateMetadata + BlogPosting JSON-LD)
  admin/
    login/page.tsx          Admin login
    layout.tsx               Admin metadata (noindex) + shell
    page.tsx                 Dashboard overview
    content/page.tsx         Content & Card Manager (services/pricing/portfolio/blog tabs)
    layout-customizer/page.tsx  Section toggle/text editor
    messages/page.tsx        Contact form inbox
components/
  layout/                  Navbar, Footer, FloatingContactButton
  home/                    Hero, Services, Pricing, Portfolio, Contact
  blog/                    Public blog list/detail client components
  admin/                   Sidebar, guards, forms, modals, layout shell
  seo/                     StructuredData (Organization/LocalBusiness/Service JSON-LD)
  ui/                      Shared button/section/animation primitives
store/                     Zustand stores (site content, messages, blog posts)
lib/                       Types, default data, seo config, auth helper, utils
assets/fonts/              Inter .woff files used by next/og image generation
```

## Supabase integration (full admin panel)

Every admin-editable table/section is backed by a real Supabase table instead
of only `localStorage`, so it persists across devices/browsers and updates in
realtime everywhere the site is open.

**Setup:**

1. `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are already
   set in `.env.local` for this project.
2. Run **all seven** migrations, in order, via your Supabase project's **SQL
   Editor** (Dashboard → SQL Editor → New query → paste → Run):
   - `supabase/migrations/20260724_create_portfolio_items.sql` — creates
     `portfolio_items` (used by the Portfolio tab + homepage Portfolio section)
   - `supabase/migrations/20260724_2_create_site_settings_and_more.sql` —
     creates `service_items` (Services tab + homepage Services section),
     `site_settings` (Layout Customizer: navbar/logo/hero/section
     toggles/contact/footer), and `contact_messages` (Messages inbox +
     the public contact form)
   - `supabase/migrations/20260724_3_storage_and_service_images.sql` — adds
     `service_items.image_url` and creates the public `site-images` Storage
     bucket used by the admin panel's file uploader
   - `supabase/migrations/20260724_4_pricing_plans.sql` — creates
     `pricing_plans` (Pricing tab + homepage Pricing section), adds the
     `pricing` section toggle/heading into `site_settings`, and appends a
     "ราคา" link to the navbar
   - `supabase/migrations/20260725_floating_contact.sql` — adds the
     `floatingContact` (enabled/lineUrl/phone) section into `site_settings`
     for the bottom-right floating LINE/call button
   - `supabase/migrations/20260727_blog_posts.sql` — creates `blog_posts`
     (Blog tab + `/blog` list + `/blog/[slug]` detail pages) and appends a
     "บทความ" (`/blog`) link to the navbar
   - `supabase/migrations/20260727_2_services_background_image.sql` — adds
     the `services.backgroundImages` array field into `site_settings` for
     the optional auto-cycling background photo slider behind the homepage
     Services section
   All scripts enable Row Level Security with public read/write policies
   (suitable for this project's client-side-only admin gate), turn on
   realtime, and seed sensible defaults.
3. That's it — every tab in `/admin` will show a green "Supabase
   (เรียลไทม์)" badge once connected, and the public site will read live from
   the same tables.

If the Supabase env vars are ever removed, the app automatically falls back to
managing everything in `localStorage` via `store/useSiteStore.ts` /
`store/useMessagesStore.ts`, so it never breaks — you'll see amber "Local
Storage" badges in the admin panel instead.

The relevant files:

- `lib/supabaseClient.ts` — Supabase client singleton (`null` if unconfigured)
- `lib/portfolioApi.ts` / `hooks/usePortfolioItems.ts` — Portfolio cards
- `lib/serviceApi.ts` / `hooks/useServiceItems.ts` — Service cards
- `lib/pricingApi.ts` / `hooks/usePricingPlans.ts` — Pricing plan cards
- `lib/blogApi.ts` / `hooks/useBlogPosts.ts` (admin, all posts) /
  `hooks/usePublicBlogPosts.ts` (public, published-only) — Blog posts
- `lib/messagesApi.ts` / `hooks/useContactMessages.ts` — Contact form inbox
- `lib/siteSettingsApi.ts` / `lib/siteSettingsMapping.ts` /
  `hooks/useSiteSettingsSync.ts` — navbar/hero/section toggles/contact/footer,
  stored as a single JSON row (`site_settings`) and merged transparently into
  the existing `useSiteStore` Zustand store. `useSiteSettingsSync()` runs once
  from `components/StoreHydration.tsx`: it pulls the remote row on mount,
  subscribes to realtime changes, and pushes local edits back to Supabase.

## Image uploads (Supabase Storage)

Both the Portfolio and Services card forms in `/admin/content` use a shared
`components/admin/ImageUploader.tsx` component instead of a plain "paste a
URL" text field:

- Click-to-browse or drag-and-drop a file straight from your computer
  (PNG/JPG/WEBP, up to 5MB)
- The file uploads directly to the public **`site-images`** bucket in
  Supabase Storage (organized as `site-images/portfolio/...` and
  `site-images/services/...`), and the resulting public URL is saved on the
  card
- Hovering an existing image reveals **replace** and **delete** controls;
  replacing or deleting a card's image (or deleting the whole card) also
  removes the old file from Storage automatically, so unused uploads don't
  pile up
- The Services form's image is optional — if left empty, the card falls back
  to its icon (unchanged behavior); if set, the uploaded image replaces the
  icon on both the admin list and the public site
- If Supabase isn't configured, the uploader still works by embedding the
  image as a data URL in `localStorage` (no upload step), so the feature
  never breaks the app — you'll just see a small notice that it won't sync
  across devices

Relevant files: `lib/storageApi.ts` (upload/delete helpers),
`components/admin/ImageUploader.tsx` (the reusable UI), and
`supabase/migrations/20260724_3_storage_and_service_images.sql` (bucket +
`service_items.image_url` column).

## Technical SEO

The site ships with a full technical-SEO layer, tuned for both classic search
engines and AI/LLM crawlers:

- **Structured Data (JSON-LD)** — `components/seo/StructuredData.tsx` renders
  a single `@graph` script (on `/`) with interlinked **Organization**,
  **LocalBusiness** (Khon Kaen), **WebSite**, and **Service** entities (Custom
  Web Development, Platform Solutions, Ready-to-use Websites). All business
  facts (legal name, address, geo-coordinates, phone, opening hours) live in
  `lib/seo.ts` — update that file if the official company details change.
- **Metadata** — `app/layout.tsx` sets a sitewide title template, description,
  keywords, canonical URL, `robots`/`googleBot` directives, Open Graph, and
  Twitter Card defaults; `app/page.tsx` overrides them with the homepage's
  specific SEO title/description. `app/admin/layout.tsx` marks the entire
  `/admin` segment `noindex, nofollow` since it's internal tooling.
- **Open Graph image & favicon** — `app/opengraph-image.tsx` and
  `app/icon.tsx` generate branded PNGs on the fly with `next/og`
  (`ImageResponse`), using the bundled `assets/fonts/Inter-*.woff` files so
  image generation is fully offline/deterministic (see the patch note below).
- **Sitemap & robots** — `app/sitemap.ts` and `app/robots.ts` (Next.js file
  conventions) serve `/sitemap.xml` and `/robots.txt`, disallowing `/admin`.
- **Semantic HTML** — `<header>`/`<main>`/`<footer>` landmarks, one `<h1>` in
  the Hero with `<h2>`/`<h3>` section/card headings, service/pricing cards as
  `<article>`, and the footer contact block as `<address>` with `mailto:`/
  `tel:` links.
- **Performance** — `next/font` self-hosts Inter + Noto Sans Thai with
  `display: swap`; below-the-fold `<img>` tags use `loading="lazy"` +
  `decoding="async"`; `next.config.mjs` disables the `X-Powered-By` header;
  the root layout preconnects to the Supabase Storage domain used for
  portfolio/service/logo images.
- **Site URL** — controlled by `NEXT_PUBLIC_SITE_URL` (defaults to
  `https://www.dechasawatgroup.com`, see `.env.example`). Update it once the
  site is live on its real domain — it drives `metadataBase`, canonical
  links, Open Graph URLs, the sitemap, and all JSON-LD `@id`s.

### Known Windows dev-build quirk (already patched)

`next/og`'s bundled `@vercel/og` module has an
[upstream bug](https://github.com/vercel/next.js/issues/77164) that crashes
on import on some Windows + Node.js version combinations (fixed upstream in
Next.js 15.3+). Since this project is pinned to Next 14, the fix is applied
locally via [`patch-package`](https://www.npmjs.com/package/patch-package):
`patches/next+14.2.5.patch` is applied automatically by the `postinstall`
script after every `npm install`. This only affects local Windows dev builds
— it does not occur on Linux (e.g. Vercel deployments).

## Tech stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion (scroll reveals, hover/floating effects, drag-to-reorder)
- Zustand (state management + persistence)
- lucide-react (icons)
