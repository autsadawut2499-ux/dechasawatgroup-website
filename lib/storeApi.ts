import { supabase } from "./supabaseClient";
import {
  EMPTY_ITEM_COUNTERS,
  type StoreItemCounters,
  type StorePlatformId,
  type StoreProduct,
  type StoreProductCategory,
  type StoreProductInput,
} from "./storeTypes";

const TABLE = "store_products";
const COLUMNS = [
  "id",
  "slug",
  "name",
  "category",
  "author_name",
  "author_contact_url",
  "price",
  "is_free",
  "currency",
  "short_intro",
  "highlights",
  "advantages",
  "item_counters",
  "features",
  "tech_stack",
  "platforms",
  "version",
  "thumbnail_url",
  "screenshot_urls",
  "tags",
  "instructions",
  "license",
  "source_file_url",
  "live_demo_url",
  "published",
  "created_at",
  "updated_at",
].join(", ");

interface StoreProductRow {
  id: string;
  slug: string;
  name: string;
  category: StoreProductCategory;
  author_name: string;
  author_contact_url?: string | null;
  price: number | string;
  is_free: boolean;
  currency: string;
  short_intro: string;
  highlights: unknown;
  advantages: string;
  item_counters: unknown;
  features: unknown;
  tech_stack: unknown;
  platforms: unknown;
  version: string;
  thumbnail_url: string;
  screenshot_urls: unknown;
  tags: unknown;
  instructions: string;
  license: string;
  source_file_url: string;
  live_demo_url: string;
  published: boolean;
  created_at: string;
  updated_at: string;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item)).filter(Boolean);
}

function asPlatforms(value: unknown): StorePlatformId[] {
  const allowed = new Set(["web", "ios", "android"]);
  return asStringArray(value).filter((item): item is StorePlatformId => allowed.has(item));
}

function asCounters(value: unknown): StoreItemCounters {
  if (!value || typeof value !== "object") return { ...EMPTY_ITEM_COUNTERS };
  const raw = value as Record<string, unknown>;
  return {
    appState: Number(raw.appState ?? 0) || 0,
    components: Number(raw.components ?? 0) || 0,
    customFunctions: Number(raw.customFunctions ?? 0) || 0,
    dataTypes: Number(raw.dataTypes ?? 0) || 0,
    pages: Number(raw.pages ?? 0) || 0,
  };
}

function fromRow(row: StoreProductRow): StoreProduct {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    authorName: row.author_name,
    authorContactUrl: row.author_contact_url ?? "",
    price: Number(row.price) || 0,
    isFree: Boolean(row.is_free),
    currency: "THB",
    shortIntro: row.short_intro ?? "",
    highlights: asStringArray(row.highlights),
    advantages: row.advantages ?? "",
    itemCounters: asCounters(row.item_counters),
    features: asStringArray(row.features),
    techStack: asStringArray(row.tech_stack),
    platforms: asPlatforms(row.platforms),
    version: row.version || "1.0",
    thumbnailUrl: row.thumbnail_url ?? "",
    screenshotUrls: asStringArray(row.screenshot_urls),
    tags: asStringArray(row.tags),
    instructions: row.instructions ?? "",
    license: row.license ?? "",
    sourceFileUrl: row.source_file_url ?? "",
    liveDemoUrl: row.live_demo_url ?? "",
    published: Boolean(row.published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toRowPayload(product: Partial<StoreProductInput>) {
  const payload: Record<string, unknown> = {};
  if (product.slug !== undefined) payload.slug = product.slug;
  if (product.name !== undefined) payload.name = product.name;
  if (product.category !== undefined) payload.category = product.category;
  if (product.authorName !== undefined) payload.author_name = product.authorName;
  if (product.authorContactUrl !== undefined) payload.author_contact_url = product.authorContactUrl;
  if (product.price !== undefined) payload.price = product.price;
  if (product.isFree !== undefined) payload.is_free = product.isFree;
  if (product.currency !== undefined) payload.currency = product.currency;
  if (product.shortIntro !== undefined) payload.short_intro = product.shortIntro;
  if (product.highlights !== undefined) payload.highlights = product.highlights;
  if (product.advantages !== undefined) payload.advantages = product.advantages;
  if (product.itemCounters !== undefined) payload.item_counters = product.itemCounters;
  if (product.features !== undefined) payload.features = product.features;
  if (product.techStack !== undefined) payload.tech_stack = product.techStack;
  if (product.platforms !== undefined) payload.platforms = product.platforms;
  if (product.version !== undefined) payload.version = product.version;
  if (product.thumbnailUrl !== undefined) payload.thumbnail_url = product.thumbnailUrl;
  if (product.screenshotUrls !== undefined) payload.screenshot_urls = product.screenshotUrls;
  if (product.tags !== undefined) payload.tags = product.tags;
  if (product.instructions !== undefined) payload.instructions = product.instructions;
  if (product.license !== undefined) payload.license = product.license;
  if (product.sourceFileUrl !== undefined) payload.source_file_url = product.sourceFileUrl;
  if (product.liveDemoUrl !== undefined) payload.live_demo_url = product.liveDemoUrl;
  if (product.published !== undefined) payload.published = product.published;
  return payload;
}

function assertSupabase() {
  if (!supabase) {
    throw new Error("Supabase client is not configured. Check NEXT_PUBLIC_SUPABASE_URL / ANON_KEY.");
  }
  return supabase;
}

/** Admin: every product, drafts included. */
export async function fetchStoreProducts(): Promise<StoreProduct[]> {
  const client = assertSupabase();
  const { data, error } = await client
    .from(TABLE)
    .select(COLUMNS)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as unknown as StoreProductRow[]).map(fromRow);
}

/** Public: published products only. */
export async function fetchPublishedStoreProducts(): Promise<StoreProduct[]> {
  const client = assertSupabase();
  const { data, error } = await client
    .from(TABLE)
    .select(COLUMNS)
    .eq("published", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as unknown as StoreProductRow[]).map(fromRow);
}

export async function fetchPublishedStoreProductBySlug(slug: string): Promise<StoreProduct | null> {
  const client = assertSupabase();
  const { data, error } = await client
    .from(TABLE)
    .select(COLUMNS)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) throw error;
  return data ? fromRow(data as unknown as StoreProductRow) : null;
}

export async function createStoreProduct(product: StoreProductInput): Promise<StoreProduct> {
  const client = assertSupabase();
  const { data, error } = await client
    .from(TABLE)
    .insert(toRowPayload(product))
    .select(COLUMNS)
    .single();
  if (error) throw error;
  return fromRow(data as unknown as StoreProductRow);
}

export async function updateStoreProductRemote(id: string, product: Partial<StoreProductInput>): Promise<void> {
  const client = assertSupabase();
  const { error } = await client.from(TABLE).update(toRowPayload(product)).eq("id", id);
  if (error) throw error;
}

export async function deleteStoreProductRemote(id: string): Promise<void> {
  const client = assertSupabase();
  const { error } = await client.from(TABLE).delete().eq("id", id);
  if (error) throw error;
}

export function isDuplicateStoreSlugError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { code?: string; message?: string };
  return err.code === "23505" || /store_products_slug_key/i.test(err.message ?? "");
}
