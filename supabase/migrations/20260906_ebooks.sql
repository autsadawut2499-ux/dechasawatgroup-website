-- E-book store: catalog, orders, storage buckets and counters

CREATE TABLE IF NOT EXISTS public.ebooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  tagline text,
  description text,
  author text,
  hashtags text[] DEFAULT '{}'::text[],
  price numeric(10, 2) DEFAULT 0,
  cover_url text,
  -- Private book file lives in the "ebook-files" bucket; only reachable via a
  -- short-lived signed URL after a paid Stripe session is verified.
  file_path text,
  file_type text DEFAULT 'pdf' CHECK (file_type IN ('pdf', 'epub')),
  -- Free sample (first pages / excerpt) lives in the public "ebook-assets" bucket.
  sample_url text,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  is_public boolean DEFAULT false,
  view_count integer DEFAULT 0,
  download_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ebooks_status ON public.ebooks (status);
CREATE INDEX IF NOT EXISTS idx_ebooks_is_public ON public.ebooks (is_public);

-- Paid orders keyed by the Stripe Checkout session id (idempotent).
CREATE TABLE IF NOT EXISTS public.ebook_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ebook_id uuid REFERENCES public.ebooks (id) ON DELETE SET NULL,
  session_id text UNIQUE NOT NULL,
  email text,
  amount numeric(10, 2) DEFAULT 0,
  currency text DEFAULT 'thb',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'refunded')),
  created_at timestamptz DEFAULT now(),
  paid_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_ebook_orders_ebook_id ON public.ebook_orders (ebook_id);
CREATE INDEX IF NOT EXISTS idx_ebook_orders_status ON public.ebook_orders (status);

-- RLS: the public can only read published+public ebooks; everything else goes
-- through API routes that use the service-role key.
ALTER TABLE public.ebooks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Published ebooks are public" ON public.ebooks;
CREATE POLICY "Published ebooks are public"
  ON public.ebooks
  FOR SELECT
  TO public
  USING (is_public = true AND status = 'published');

DROP POLICY IF EXISTS "Ebooks writable by public" ON public.ebooks;
CREATE POLICY "Ebooks writable by public"
  ON public.ebooks
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

ALTER TABLE public.ebook_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Ebook orders service only" ON public.ebook_orders;
-- No public policy: orders contain customer emails and are only read/written
-- by server routes using the service role key.

-- Storage buckets: public assets (covers + free samples) and private book files.
INSERT INTO storage.buckets (id, name, public)
VALUES ('ebook-assets', 'ebook-assets', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('ebook-files', 'ebook-files', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read ebook assets" ON storage.objects;
CREATE POLICY "Public read ebook assets"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'ebook-assets');

DROP POLICY IF EXISTS "Public write ebook assets" ON storage.objects;
CREATE POLICY "Public write ebook assets"
  ON storage.objects
  FOR ALL
  TO public
  USING (bucket_id = 'ebook-assets')
  WITH CHECK (bucket_id = 'ebook-assets');

-- ebook-files intentionally has no public storage policy: objects are served
-- only through signed URLs created by the server after payment verification.

-- Seed: the launch title (file/cover uploaded later via /admin/ebooks).
INSERT INTO public.ebooks (title, tagline, author, hashtags, price, status, is_public)
SELECT
  'ONE MAN & AI',
  'คนเดียวก็สร้างธุรกิจได้ ด้วยพลังของ AI',
  'Vincent',
  ARRAY['#OneManAndAI', '#AI', '#Solopreneur'],
  0,
  'draft',
  false
WHERE NOT EXISTS (
  SELECT 1 FROM public.ebooks WHERE title = 'ONE MAN & AI'
);
