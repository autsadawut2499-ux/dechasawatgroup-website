import type { StoreProduct } from "./storeTypes";

const now = "2026-08-08T08:00:00.000Z";

/**
 * Demo catalog so Store cards + detail layout can be previewed immediately.
 * Shown only when the live catalog is empty (no published products yet).
 */
export const STORE_SEED_PRODUCTS: StoreProduct[] = [
  {
    id: "seed-webapp-huber-eats",
    slug: "huber-eats-food-delivery-ui-kit",
    name: "Huber Eats: Food Delivery App UI Kit",
    category: "web_app",
    authorName: "BuilderKing",
    price: 0,
    isFree: true,
    currency: "THB",
    shortIntro:
      "ชุด UI Kit สำหรับแอปสั่งอาหารครบวงจร ตั้งแต่หน้า Home, ร้านค้า, ตะกร้า ไปจนถึงติดตามออเดอร์ — พร้อมคอมโพเนนต์ที่ใช้ซ้ำได้ทันที",
    highlights: [
      "Optimal UI/UX practices for food delivery flows",
      "Component-based design ready to customize",
      "Onboarding + auth + checkout screens included",
    ],
    advantages:
      "ลดเวลาออกแบบหน้าจอหลักของแอป Delivery ได้หลายวัน\n\nเหมาะกับทีมที่อยากได้โครงสร้างพร้อมใช้ แล้วปรับแบรนด์สี/ฟอนต์ให้เข้ากับธุรกิจตัวเองอย่างรวดเร็ว",
    itemCounters: {
      appState: 12,
      components: 29,
      customFunctions: 3,
      dataTypes: 3,
      pages: 43,
    },
    features: ["Animation", "Responsive layouts", "Reusable cards & lists"],
    techStack: ["Firebase Storage", "FlutterFlow", "Google Maps style UI"],
    platforms: ["web", "ios", "android"],
    version: "1.0",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1200&q=80",
    screenshotUrls: [
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80",
    ],
    tags: ["UI Kit", "E-Commerce", "Business", "Onboarding", "Clean"],
    instructions:
      "1. Clone / ดาวน์โหลดโปรเจกต์\n2. เปลี่ยนสีแบรนด์ใน Theme\n3. เชื่อม API ร้านอาหารของคุณ\n4. ทดสอบ flow สั่งซื้อบน Web และมือถือ",
    license:
      "อนุญาตให้ใช้ในโปรเจกต์ลูกค้าได้ไม่จำกัดจำนวน\nห้ามนำไปขายต่อเป็น Template เดิมโดยไม่ดัดแปลง",
    sourceFileUrl: "",
    // Use an embeddable URL for local preview; replace with your Vercel app URL in admin.
    liveDemoUrl: "https://example.com/",
    published: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "seed-tool-seo-audit",
    slug: "pulse-seo-audit-toolkit",
    name: "Pulse SEO Audit Toolkit",
    category: "tool",
    authorName: "Dechasawat Labs",
    price: 1490,
    isFree: false,
    currency: "THB",
    shortIntro:
      "เครื่องมือตรวจสุขภาพ SEO แบบรวดเร็ว ครอบคลุม meta tags, sitemap hints, และ checklist ก่อนส่ง Google Search Console",
    highlights: [
      "One-click site health summary",
      "Export checklist เป็น PDF-ready text",
      "เหมาะกับเอเจนซี่และฟรีแลนซ์",
    ],
    advantages:
      "ช่วยทีมคอนเทนต์และนักพัฒนาคุยภาษาเดียวกันก่อนขึ้นโปรดักชัน\n\nตัดขั้นตอนตรวจเช็กซ้ำด้วยมือ และเห็นจุดที่ต้องแก้ทันที",
    itemCounters: {
      appState: 6,
      components: 14,
      customFunctions: 8,
      dataTypes: 4,
      pages: 11,
    },
    features: ["Audit dashboard", "Issue severity tags", "Copy-ready fixes"],
    techStack: ["Next.js", "Supabase", "Chart widgets"],
    platforms: ["web"],
    version: "2.1",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    screenshotUrls: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1543286386-713bdd548da4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518186285589-2f7649de83e0?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1200&q=80",
    ],
    tags: ["Business", "Dashboard", "Clean"],
    instructions:
      "1. เปิด Tool แล้วใส่โดเมนเว็บไซต์\n2. กด Run Audit\n3. ตรวจรายการ Priority สูงก่อน\n4. Export ผลสรุปส่งให้ลูกค้า",
    license: "ใช้งานได้ 1 ทีม / 1 องค์กรต่อไลเซนส์\nห้าม redistributed ซอร์สโค้ดสาธารณะ",
    sourceFileUrl: "",
    liveDemoUrl: "https://example.com/",
    published: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "seed-plugin-anim-kit",
    slug: "motion-craft-animation-plugin",
    name: "MotionCraft Animation Plugin",
    category: "plugin",
    authorName: "Studio Nova",
    price: 890,
    isFree: false,
    currency: "THB",
    shortIntro:
      "ปลั๊กอินแอนิเมชันสำเร็จรูปสำหรับปุ่ม การ์ด และ micro-interactions — ติดตั้งแล้วเลือก preset ได้ทันที",
    highlights: [
      "20+ motion presets",
      "เบาและปรับแต่ง easing ได้",
      "รองรับ Web + PWA shells",
    ],
    advantages:
      "ทำให้หน้าเว็บดูพรีเมียมโดยไม่ต้องเขียน motion จากศูนย์\n\nดีไซเนอร์และนักพัฒนาแชร์ภาษา preset เดียวกันได้ง่าย",
    itemCounters: {
      appState: 2,
      components: 18,
      customFunctions: 5,
      dataTypes: 1,
      pages: 6,
    },
    features: ["Animation", "Preset library", "Reduced-motion friendly"],
    techStack: ["Framer Motion", "TypeScript", "CSS variables"],
    platforms: ["web", "android"],
    version: "1.4",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    screenshotUrls: [
      "https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1200&q=80",
    ],
    tags: ["Animation", "UI Kit", "Clean", "Design"],
    instructions:
      "1. ติดตั้งแพ็กเกจปลั๊กอิน\n2. Import preset ที่ต้องการ\n3. ผูกกับคอมโพเนนต์ปุ่ม/การ์ด\n4. ปรับ duration ใน theme tokens",
    license: "Commercial use ได้ในโปรเจกต์ลูกค้า\nห้ามขายปลั๊กอินต่อในรูปแบบเดิม",
    sourceFileUrl: "",
    liveDemoUrl: "https://example.com/",
    published: true,
    createdAt: now,
    updatedAt: now,
  },
];

export function getStoreSeedProductBySlug(slug: string): StoreProduct | null {
  try {
    const normalized = slug.normalize("NFC");
    return STORE_SEED_PRODUCTS.find((p) => p.slug.normalize("NFC") === normalized) ?? null;
  } catch {
    return STORE_SEED_PRODUCTS.find((p) => p.slug === slug) ?? null;
  }
}
