/** Shared Digital Store catalog types (public storefront + admin CRUD). */

export const STORE_CATEGORIES = [
  { id: "all", label: "ทั้งหมด" },
  { id: "website", label: "เว็บไซต์" },
  { id: "web_app", label: "Web Apps" },
  { id: "plugin", label: "Plugins" },
  { id: "tool", label: "Tools" },
  { id: "pwa", label: "PWA" },
] as const;

export type StoreCategoryId = (typeof STORE_CATEGORIES)[number]["id"];
export type StoreProductCategory = Exclude<StoreCategoryId, "all">;

export const STORE_PRODUCT_CATEGORIES: { id: StoreProductCategory; label: string }[] = [
  { id: "website", label: "Website" },
  { id: "web_app", label: "Web App" },
  { id: "plugin", label: "Plugin" },
  { id: "tool", label: "Tool" },
  { id: "pwa", label: "PWA" },
];

export const STORE_PLATFORMS = [
  { id: "web", label: "Web" },
  { id: "ios", label: "iOS" },
  { id: "android", label: "Android" },
] as const;

export type StorePlatformId = (typeof STORE_PLATFORMS)[number]["id"];

export const STORE_TAG_SUGGESTIONS = [
  "Animation",
  "UI Kit",
  "Business",
  "E-Commerce",
  "Clean",
  "Dashboard",
  "Firebase",
  "FlutterFlow",
] as const;

export interface StoreItemCounters {
  appState: number;
  components: number;
  customFunctions: number;
  dataTypes: number;
  pages: number;
}

export const EMPTY_ITEM_COUNTERS: StoreItemCounters = {
  appState: 0,
  components: 0,
  customFunctions: 0,
  dataTypes: 0,
  pages: 0,
};

export interface StoreProduct {
  id: string;
  slug: string;
  name: string;
  category: StoreProductCategory;
  authorName: string;
  /** LINE ID, line.me URL, or other creator contact link. */
  authorContactUrl: string;
  price: number;
  isFree: boolean;
  currency: "THB";
  shortIntro: string;
  highlights: string[];
  advantages: string;
  itemCounters: StoreItemCounters;
  features: string[];
  techStack: string[];
  platforms: StorePlatformId[];
  version: string;
  thumbnailUrl: string;
  screenshotUrls: string[];
  tags: string[];
  instructions: string;
  license: string;
  sourceFileUrl: string;
  liveDemoUrl: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export type StoreProductInput = Omit<StoreProduct, "id" | "createdAt" | "updatedAt">;

export function formatStorePrice(price: number, isFree = false, currency: string = "THB") {
  if (isFree || price <= 0) return "ฟรี";
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(price);
}

export function storeCategoryLabel(category: StoreProductCategory) {
  return STORE_PRODUCT_CATEGORIES.find((item) => item.id === category)?.label ?? category;
}

export function parseLines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

export function linesToText(lines: string[]): string {
  return lines.join("\n");
}

/**
 * Normalize admin-entered LINE ID / contact value into an openable URL.
 * Accepts full https URLs, line.me / lin.ee hosts, or bare @ids.
 */
export function normalizeAuthorContactUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^(line\.me|lin\.ee)\//i.test(trimmed)) return `https://${trimmed}`;
  const id = trimmed.startsWith("@") ? trimmed : `@${trimmed.replace(/^@+/, "")}`;
  return `https://line.me/ti/p/${encodeURIComponent(id)}`;
}
