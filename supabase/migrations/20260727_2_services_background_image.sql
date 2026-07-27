-- Adds a multi-image background slider for the "Our Services" section.
-- (Supersedes an earlier single-image `backgroundImageUrl` field with an
-- array `backgroundImages`, migrating any existing value into the array.)
-- Safe to run multiple times: only touches rows that don't already have the
-- `services.backgroundImages` key set.

update public.site_settings
set content = jsonb_set(
  content #- '{services,backgroundImageUrl}',
  '{services,backgroundImages}',
  case
    when coalesce(content->'services'->>'backgroundImageUrl', '') <> ''
      then jsonb_build_array(content->'services'->>'backgroundImageUrl')
    else coalesce(content->'services'->'backgroundImages', '[]'::jsonb)
  end,
  true
)
where id = 1
  and not (content->'services' ? 'backgroundImages');
