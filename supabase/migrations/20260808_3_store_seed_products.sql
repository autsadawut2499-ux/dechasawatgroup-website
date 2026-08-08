-- Optional demo products for Digital Store preview.
-- Safe to run more than once (skips when slug already exists).

insert into public.store_products (
  slug, name, category, author_name, price, is_free, currency,
  short_intro, highlights, advantages, item_counters, features, tech_stack,
  platforms, version, thumbnail_url, screenshot_urls, tags,
  instructions, license, source_file_url, live_demo_url, published
)
select * from (values
  (
    'huber-eats-food-delivery-ui-kit',
    'Huber Eats: Food Delivery App UI Kit',
    'web_app',
    'BuilderKing',
    0::numeric,
    true,
    'THB',
    'ชุด UI Kit สำหรับแอปสั่งอาหารครบวงจร ตั้งแต่หน้า Home, ร้านค้า, ตะกร้า ไปจนถึงติดตามออเดอร์',
    '["Optimal UI/UX practices for food delivery flows","Component-based design ready to customize","Onboarding + auth + checkout screens included"]'::jsonb,
    'ลดเวลาออกแบบหน้าจอหลักของแอป Delivery ได้หลายวัน',
    '{"appState":12,"components":29,"customFunctions":3,"dataTypes":3,"pages":43}'::jsonb,
    '["Animation","Responsive layouts","Reusable cards & lists"]'::jsonb,
    '["Firebase Storage","FlutterFlow","Google Maps style UI"]'::jsonb,
    '["web","ios","android"]'::jsonb,
    '1.0',
    'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1200&q=80',
    '["https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80","https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80"]'::jsonb,
    '["UI Kit","E-Commerce","Business","Clean"]'::jsonb,
    '1. Clone / ดาวน์โหลดโปรเจกต์\n2. เปลี่ยนสีแบรนด์ใน Theme\n3. เชื่อม API ร้านอาหารของคุณ',
    'อนุญาตให้ใช้ในโปรเจกต์ลูกค้าได้ ไม่จำกัดจำนวน',
    '',
    'https://marketplace.flutterflow.io/',
    true
  ),
  (
    'pulse-seo-audit-toolkit',
    'Pulse SEO Audit Toolkit',
    'tool',
    'Dechasawat Labs',
    1490::numeric,
    false,
    'THB',
    'เครื่องมือตรวจสุขภาพ SEO แบบรวดเร็ว ครอบคลุม meta tags และ checklist ก่อนส่ง Google Search Console',
    '["One-click site health summary","Export checklist","เหมาะกับเอเจนซี่และฟรีแลนซ์"]'::jsonb,
    'ช่วยทีมคอนเทนต์และนักพัฒนาคุยภาษาเดียวกันก่อนขึ้นโปรดักชัน',
    '{"appState":6,"components":14,"customFunctions":8,"dataTypes":4,"pages":11}'::jsonb,
    '["Audit dashboard","Issue severity tags","Copy-ready fixes"]'::jsonb,
    '["Next.js","Supabase","Chart widgets"]'::jsonb,
    '["web"]'::jsonb,
    '2.1',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
    '["https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80"]'::jsonb,
    '["Business","Dashboard","Clean"]'::jsonb,
    '1. ใส่โดเมนเว็บไซต์\n2. กด Run Audit\n3. ตรวจ Priority สูงก่อน',
    'ใช้งานได้ 1 ทีม / 1 องค์กรต่อไลเซนส์',
    '',
    'https://www.dechasawatgroup.com/',
    true
  ),
  (
    'motion-craft-animation-plugin',
    'MotionCraft Animation Plugin',
    'plugin',
    'Studio Nova',
    890::numeric,
    false,
    'THB',
    'ปลั๊กอินแอนิเมชันสำเร็จรูปสำหรับปุ่ม การ์ด และ micro-interactions',
    '["20+ motion presets","เบาและปรับแต่ง easing ได้","รองรับ Web + PWA shells"]'::jsonb,
    'ทำให้หน้าเว็บดูพรีเมียมโดยไม่ต้องเขียน motion จากศูนย์',
    '{"appState":2,"components":18,"customFunctions":5,"dataTypes":1,"pages":6}'::jsonb,
    '["Animation","Preset library","Reduced-motion friendly"]'::jsonb,
    '["Framer Motion","TypeScript","CSS variables"]'::jsonb,
    '["web","android"]'::jsonb,
    '1.4',
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    '["https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1200&q=80"]'::jsonb,
    '["Animation","UI Kit","Clean","Design"]'::jsonb,
    '1. ติดตั้งแพ็กเกจ\n2. Import preset\n3. ผูกกับคอมโพเนนต์',
    'Commercial use ได้ในโปรเจกต์ลูกค้า',
    '',
    'https://www.dechasawatgroup.com/#portfolio',
    true
  )
) as seed(
  slug, name, category, author_name, price, is_free, currency,
  short_intro, highlights, advantages, item_counters, features, tech_stack,
  platforms, version, thumbnail_url, screenshot_urls, tags,
  instructions, license, source_file_url, live_demo_url, published
)
where not exists (
  select 1 from public.store_products p where p.slug = seed.slug
);
