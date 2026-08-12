-- Remove Digital Store demo/mock products (if previously seeded).
-- Safe to run more than once. Does not touch Stripe, orders, or other tables.

delete from public.store_products
where slug in (
  'huber-eats-food-delivery-ui-kit',
  'pulse-seo-audit-toolkit',
  'motion-craft-animation-plugin'
);
