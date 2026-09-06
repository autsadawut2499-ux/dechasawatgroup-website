-- Per-language e-book files: one ebook can ship a TH / EN / ZH file.
-- Paths live in the private "ebook-files" bucket and are only reachable via
-- signed URLs issued after payment verification — this table has no public
-- read policy on purpose (paths alone are useless, but we keep it locked
-- down so file metadata is only exposed through the API).

CREATE TABLE IF NOT EXISTS public.ebook_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ebook_id uuid NOT NULL REFERENCES public.ebooks (id) ON DELETE CASCADE,
  locale text NOT NULL CHECK (locale IN ('th', 'en', 'zh')),
  file_path text NOT NULL,
  file_type text DEFAULT 'pdf' CHECK (file_type IN ('pdf', 'epub')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE (ebook_id, locale)
);

CREATE INDEX IF NOT EXISTS idx_ebook_files_ebook_id ON public.ebook_files (ebook_id);

ALTER TABLE public.ebook_files ENABLE ROW LEVEL SECURITY;
-- Intentionally no public policies: server routes use the service role key.
