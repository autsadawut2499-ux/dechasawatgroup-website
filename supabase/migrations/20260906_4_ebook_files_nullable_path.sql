-- A locale row may exist before its book file is uploaded (cover/sample first),
-- so file_path must accept NULL until the file slot is filled.
ALTER TABLE public.ebook_files
  ALTER COLUMN file_path DROP NOT NULL;
