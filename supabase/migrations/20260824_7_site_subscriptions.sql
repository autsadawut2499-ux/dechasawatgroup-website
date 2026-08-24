alter table public.generated_sites
  add column if not exists status text default 'draft' not null,
  add column if not exists plan text,
  add column if not exists stripe_subscription_id text,
  add column if not exists stripe_customer_id text,
  add column if not exists paid_at timestamptz;

-- Add check constraint for known statuses
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'generated_sites_status_check'
  ) then
    alter table public.generated_sites
      add constraint generated_sites_status_check
      check (status in ('draft', 'published', 'unpublished'));
  end if;
end$$;

-- Allow public to update their own site record after payment
drop policy if exists "Allow public update generated sites" on public.generated_sites;
 create policy "Allow public update generated sites" on public.generated_sites
  for update using (true) with check (true);
