alter table public.generated_sites add column if not exists custom_slug text unique;

-- Ensure both subdomain and custom_slug can be used to look up a site
-- If custom_slug is not provided, it remains null and the site is only reachable by subdomain.
create index if not exists idx_generated_sites_custom_slug on public.generated_sites (custom_slug);
create index if not exists idx_generated_sites_subdomain on public.generated_sites (subdomain);
