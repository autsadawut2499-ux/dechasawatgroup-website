-- Per-language covers/samples and purchase scope for the e-book store.

-- Each locale edition may carry its own cover art and free 1-page sample.
ALTER TABLE public.ebook_files
  ADD COLUMN IF NOT EXISTS cover_url text,
  ADD COLUMN IF NOT EXISTS sample_url text;

-- 'all'        → one purchase unlocks every uploaded language.
-- 'per_locale' → the buyer pays for a single chosen language only.
ALTER TABLE public.ebooks
  ADD COLUMN IF NOT EXISTS purchase_scope text DEFAULT 'all'
    CHECK (purchase_scope IN ('all', 'per_locale'));

-- Remember which language a per-locale order paid for.
ALTER TABLE public.ebook_orders
  ADD COLUMN IF NOT EXISTS locale text;
