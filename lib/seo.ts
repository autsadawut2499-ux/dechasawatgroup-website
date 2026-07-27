/**
 * Central source of truth for technical SEO: site identity, canonical URL,
 * default meta copy, and the official business facts (NAP - Name, Address,
 * Phone) used to build Organization / LocalBusiness / Service JSON-LD.
 *
 * Business facts here are intentionally static (not pulled from the
 * admin-editable Supabase contact settings) because structured data for
 * local SEO must stay byte-for-byte consistent with official registrations
 * (e.g. Google Business Profile). Update this file if the company's legal
 * details change.
 */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.dechasawatgroup.com").replace(/\/$/, "");

export const SITE_NAME = "DechasawatGroup";
export const SITE_LEGAL_NAME = "บริษัท เดชะสวัสดิ์ กรุ๊ป จำกัด (DECHASAWAT GROUP CO., LTD.)";
export const SITE_ALTERNATE_NAME = "Dechasawat Group";

export const SITE_TITLE_DEFAULT =
  "รับทำเว็บไซต์ ขอนแก่น | เว็บไซต์สำเร็จรูปและระบบซอฟต์แวร์ - DechasawatGroup";
export const SITE_TITLE_TEMPLATE = `%s | ${SITE_NAME}`;

export const SITE_DESCRIPTION_DEFAULT =
  "บริการรับทำเว็บไซต์ ขอนแก่น เว็บไซต์สำเร็จรูป ระบบ E-commerce และเว็บแอปพลิเคชัน โดย บริษัท เดชะสวัสดิ์ กรุ๊ป จำกัด ปรึกษาและออกแบบเบื้องต้นฟรี";

export const SITE_OG_TITLE = "รับทำเว็บไซต์ ขอนแก่น | DechasawatGroup";
export const SITE_OG_DESCRIPTION =
  "ผู้เชี่ยวชาญด้านการพัฒนาเว็บไซต์และระบบซอฟต์แวร์สำเร็จรูปในขอนแก่น บริการปรึกษาและออกแบบฟรี";

export const SITE_KEYWORDS = [
  "รับทำเว็บไซต์ ขอนแก่น",
  "เว็บไซต์สำเร็จรูป ขอนแก่น",
  "ทำเว็บ E-commerce ขอนแก่น",
  "DechasawatGroup",
  "รับทำเว็บแอปพลิเคชัน ขอนแก่น",
  "พัฒนาระบบซอฟต์แวร์ ขอนแก่น",
  "Web Development Khon Kaen",
];

/** Official registered business phone, used consistently across all schema nodes. */
export const BUSINESS_PHONE = "+6694286661";
export const BUSINESS_EMAIL = "dechasawat.group@gmail.com";

export const BUSINESS_ADDRESS = {
  streetAddress: "201 บ้านกุดนางทุย หมู่ 9",
  addressLocality: "บ้านทุ่ม",
  addressRegion: "ขอนแก่น",
  postalCode: "40000",
  addressCountry: "TH",
};

export const BUSINESS_ADDRESS_TEXT =
  "201 บ้านกุดนางทุย หมู่ 9 ตำบลบ้านทุ่ม อำเภอเมืองขอนแก่น จังหวัดขอนแก่น 40000";

export const BUSINESS_GEO = { latitude: 16.4325, longitude: 102.6417 };

export const BUSINESS_OPENING_HOURS: { dayOfWeek: string[]; opens: string; closes: string }[] = [
  {
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Sunday"],
    opens: "09:00",
    closes: "17:30",
  },
  { dayOfWeek: ["Saturday"], opens: "09:00", closes: "17:00" },
];

export const BUSINESS_PRICE_RANGE = "฿฿";

export const CORE_SERVICES: { name: string; slug: string; description: string }[] = [
  {
    name: "Custom Web Development",
    slug: "custom-web-development",
    description:
      "พัฒนาเว็บไซต์และเว็บแอปพลิเคชันแบบ Custom ตอบโจทย์ธุรกิจเฉพาะทาง ด้วยเทคโนโลยีที่ทันสมัยและปลอดภัย",
  },
  {
    name: "Platform Solutions",
    slug: "platform-solutions",
    description:
      "ออกแบบและพัฒนาแพลตฟอร์มออนไลน์ครบวงจร รองรับการขยายระบบและผู้ใช้งานจำนวนมากในอนาคต",
  },
  {
    name: "Ready-to-use Websites",
    slug: "ready-to-use-websites",
    description:
      "เว็บไซต์สำเร็จรูปดีไซน์สวยงาม พร้อมใช้งานได้ทันที เหมาะสำหรับธุรกิจที่ต้องการเริ่มต้นอย่างรวดเร็ว",
  },
];
