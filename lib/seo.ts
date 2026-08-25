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

export const SITE_NAME = "SkyNine";
export const SITE_LEGAL_NAME = "บริษัท เดชะสวัสดิ์ กรุ๊ป จำกัด (Dechasawat Group Co., Ltd.)";
export const SITE_ALTERNATE_NAME = "SkyNine";

export const SITE_TITLE_DEFAULT =
  "รับทำเว็บไซต์ ขอนแก่น | เว็บไซต์สำเร็จรูปและระบบซอฟต์แวร์ - SkyNine";
export const SITE_TITLE_TEMPLATE = `%s | ${SITE_NAME}`;

export const SITE_DESCRIPTION_DEFAULT =
  "บริการรับทำเว็บไซต์ ขอนแก่น เว็บไซต์สำเร็จรูป ระบบ E-commerce และเว็บแอปพลิเคชัน โดย บริษัท เดชะสวัสดิ์ กรุ๊ป จำกัด ปรึกษาและออกแบบเบื้องต้นฟรี";

export const SITE_OG_TITLE = "SkyNine | Website Creation and Digital Platform Development";
export const SITE_OG_DESCRIPTION =
  "ผู้เชี่ยวชาญด้านการรับสร้างเว็บไซต์และพัฒนาแพลตฟอร์ม ครบจบในที่เดียว";

/** External screenshot service used to render a live 1200×630 preview of any page. */
export function getScreenshotOgImageUrl(pageUrl: string): string {
  const cacheBust = `t=${Date.now()}`;
  const target = pageUrl.includes("?") ? `${pageUrl}&${cacheBust}` : `${pageUrl}?${cacheBust}`;
  return `https://image.thum.io/get/width/1200/crop/630/noanimate/${encodeURIComponent(target)}`;
}

export const SITE_OG_IMAGE_ALT =
  "SkyNine | Website Creation and Digital Platform Development";

export const SITE_OG_IMAGE_URL = getScreenshotOgImageUrl(SITE_URL);

export const SITE_OG_IMAGE = {
  url: SITE_OG_IMAGE_URL,
  width: 1200,
  height: 630,
  alt: SITE_OG_IMAGE_ALT,
  type: "image/png" as const,
};

/**
 * Forces a full absolute HTTPS URL for Open Graph / Twitter image tags.
 * Relative paths are resolved against SITE_URL; http:// is upgraded to https://.
 */
export function toAbsoluteHttpsUrl(pathOrUrl: string | undefined | null): string {
  const raw = (pathOrUrl || "").trim();
  if (!raw) return SITE_OG_IMAGE_URL;
  if (raw.startsWith("https://")) return raw;
  if (raw.startsWith("http://")) return `https://${raw.slice("http://".length)}`;
  return `${SITE_URL}${raw.startsWith("/") ? "" : "/"}${raw}`;
}

type OgImageInput =
  | string
  | { url: string; width?: number; height?: number; alt?: string; type?: string };

/**
 * Shared Open Graph + Twitter metadata so every page emits the required tags
 * (og:title, og:description, og:image, og:url) with absolute HTTPS image URLs.
 */
export function buildSocialMetadata(options: {
  title: string;
  description: string;
  url: string;
  images?: OgImageInput[];
  type?: "website" | "article";
  publishedTime?: string;
}) {
  const defaultScreenshot = {
    url: getScreenshotOgImageUrl(options.url),
    width: 1200,
    height: 630,
    alt: SITE_OG_IMAGE_ALT,
    type: "image/png" as const,
  };
  const imageList = (options.images?.length ? options.images : [defaultScreenshot]).map((item) => {
    if (typeof item === "string") {
      return {
        url: toAbsoluteHttpsUrl(item),
        width: 1200,
        height: 630,
        alt: SITE_OG_IMAGE_ALT,
        type: item.endsWith(".jpg") || item.endsWith(".jpeg") ? "image/jpeg" : undefined,
      };
    }
    return {
      url: toAbsoluteHttpsUrl(item.url),
      width: item.width ?? 1200,
      height: item.height ?? 630,
      alt: item.alt ?? SITE_OG_IMAGE_ALT,
      type: item.type ?? "image/png",
    };
  });

  const primaryImageUrl = imageList[0].url;

  return {
    openGraph: {
      type: options.type ?? "website",
      locale: "th_TH",
      siteName: SITE_NAME,
      url: options.url,
      title: options.title,
      description: options.description,
      images: imageList,
      ...(options.publishedTime ? { publishedTime: options.publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image" as const,
      title: options.title,
      description: options.description,
      images: [primaryImageUrl],
    },
  };
}

export const SITE_KEYWORDS = [
  "รับทำเว็บไซต์ ขอนแก่น",
  "เว็บไซต์สำเร็จรูป ขอนแก่น",
  "ทำเว็บ E-commerce ขอนแก่น",
  "SkyNine",
  "รับทำเว็บแอปพลิเคชัน ขอนแก่น",
  "พัฒนาระบบซอฟต์แวร์ ขอนแก่น",
  "Web Development Khon Kaen",
];

/** Official registered business phone, used consistently across all schema nodes. */
export const BUSINESS_PHONE = "+66942866661";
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
