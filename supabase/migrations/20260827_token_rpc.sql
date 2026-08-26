-- Atomic token deduction RPC to prevent race conditions
-- Run in Supabase SQL Editor

create or replace function public.deduct_tokens(p_slug text, p_amount integer)
returns table(success boolean, remaining integer, quota integer)
language plpgsql
as $$
declare
  r record;
begin
  update public.generated_sites
  set tokens_used = tokens_used + p_amount
  where (subdomain = p_slug or custom_slug = p_slug)
    and tokens_quota is not null
    and (tokens_used + p_amount) <= tokens_quota
  returning (tokens_quota - tokens_used)::integer, tokens_quota::integer
  into r;

  if found then
    return query select true, r.column1, r.column2;
  else
    return query select
      false,
      0,
      coalesce(
        (select tokens_quota::integer from public.generated_sites
         where subdomain = p_slug or custom_slug = p_slug
         limit 1),
        0
      );
  end if;
end;
$$;
