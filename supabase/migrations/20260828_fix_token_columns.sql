-- Fix: ensure token quota columns exist in generated_sites
-- and force PostgREST to refresh its schema cache

do $$
begin
  if not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'generated_sites'
      and column_name = 'tokens_quota'
  ) then
    alter table public.generated_sites
      add column tokens_quota integer;
  end if;

  if not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'generated_sites'
      and column_name = 'tokens_used'
  ) then
    alter table public.generated_sites
      add column tokens_used integer not null default 0;
  end if;
end$$;

-- Reload PostgREST schema cache so Supabase client sees the new columns
NOTIFY pgrst, 'reload schema';
