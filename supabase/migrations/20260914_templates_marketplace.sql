-- Templates marketplace and user site cloning support

-- Reusable website templates created by users or the platform
CREATE TABLE IF NOT EXISTS public.templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  title text NOT NULL,
  description text,
  category text,
  thumbnail_url text,
  price numeric(10, 2) DEFAULT 0,
  is_public boolean DEFAULT false,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  data_json jsonb DEFAULT '{}'::jsonb,
  html text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Track which template a generated site was cloned from
ALTER TABLE public.generated_sites
  ADD COLUMN IF NOT EXISTS template_id uuid REFERENCES public.templates (id) ON DELETE SET NULL;

-- Templates indices
CREATE INDEX IF NOT EXISTS idx_templates_category ON public.templates (category);
CREATE INDEX IF NOT EXISTS idx_templates_status ON public.templates (status);
CREATE INDEX IF NOT EXISTS idx_templates_is_public ON public.templates (is_public);
CREATE INDEX IF NOT EXISTS idx_generated_sites_template_id ON public.generated_sites (template_id);

-- RLS for templates
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Templates are public" ON public.templates;
CREATE POLICY "Templates are public"
  ON public.templates
  FOR SELECT
  TO public
  USING (is_public = true AND status = 'published');

DROP POLICY IF EXISTS "Templates can be created by public" ON public.templates;
CREATE POLICY "Templates can be created by public"
  ON public.templates
  FOR INSERT
  TO public
  WITH CHECK (true);

DROP POLICY IF EXISTS "Templates can be updated by public" ON public.templates;
CREATE POLICY "Templates can be updated by public"
  ON public.templates
  FOR UPDATE
  TO public
  USING (true);

DROP POLICY IF EXISTS "Templates can be deleted by public" ON public.templates;
CREATE POLICY "Templates can be deleted by public"
  ON public.templates
  FOR DELETE
  TO public
  USING (true);

-- Realtime for templates
do $do$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'templates'
  ) then
    alter publication supabase_realtime add table public.templates;
  end if;
end$do$;
