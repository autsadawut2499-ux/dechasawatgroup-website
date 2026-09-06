-- PWA catalog managed from /admin/appstore and shown on /appstore.

CREATE TABLE IF NOT EXISTS public.pwa_apps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  tagline text,
  description text,
  icon_url text,
  url text NOT NULL,
  category text,
  price numeric DEFAULT 0,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  is_public boolean DEFAULT false,
  install_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pwa_apps_public
  ON public.pwa_apps (status, is_public)
  WHERE status = 'published' AND is_public = true;

ALTER TABLE public.pwa_apps ENABLE ROW LEVEL SECURITY;

-- Public can read published+public apps; writes go through the service role.
DROP POLICY IF EXISTS "pwa_apps_public_read" ON public.pwa_apps;
CREATE POLICY "pwa_apps_public_read" ON public.pwa_apps
  FOR SELECT TO anon, authenticated
  USING (status = 'published' AND is_public = true);
