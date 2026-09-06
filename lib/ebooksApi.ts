import { supabase } from "@/lib/supabaseClient";
import { getServerSupabase } from "@/lib/supabaseServer";

export interface Ebook {
  id: string;
  title: string;
  tagline: string | null;
  description: string | null;
  author: string | null;
  hashtags: string[];
  price: number;
  cover_url: string | null;
  file_path: string | null;
  file_type: "pdf" | "epub" | string;
  sample_url: string | null;
  status: string;
  is_public: boolean;
  /** 'all' = one purchase unlocks every language; 'per_locale' = pay per language. */
  purchase_scope: "all" | "per_locale" | string;
  view_count: number;
  download_count: number;
  created_at: string;
  updated_at: string;
}

export interface EbookOrder {
  id: string;
  ebook_id: string | null;
  session_id: string;
  email: string | null;
  amount: number;
  currency: string;
  locale: string | null;
  status: "pending" | "paid" | "refunded" | string;
  created_at: string;
  paid_at: string | null;
}

export const EBOOK_ASSETS_BUCKET = "ebook-assets";
export const EBOOK_FILES_BUCKET = "ebook-files";
/** Signed URLs live for 10 minutes — long enough to start reading/downloading. */
export const EBOOK_SIGNED_URL_TTL_SECONDS = 600;

export const EBOOK_LOCALES = ["th", "en", "zh"] as const;
export type EbookLocale = (typeof EBOOK_LOCALES)[number];

export const EBOOK_LOCALE_LABELS: Record<EbookLocale, string> = {
  th: "ไทย",
  en: "English",
  zh: "中文",
};

export interface EbookFile {
  id: string;
  ebook_id: string;
  locale: EbookLocale;
  file_path: string | null;
  file_type: string;
  cover_url: string | null;
  sample_url: string | null;
}

/** Public-safe file info — never exposes the private storage path. */
export interface EbookFileMeta {
  locale: EbookLocale;
  file_type: string;
  cover_url: string | null;
  sample_url: string | null;
}

/* ------------------------------ public reads ----------------------------- */

export async function listPublishedEbooks(): Promise<Ebook[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("ebooks")
    .select("*")
    .eq("status", "published")
    .eq("is_public", true)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as Ebook[];
}

/** Public detail — only published + public. */
export async function getEbook(id: string): Promise<Ebook | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("ebooks")
    .select("*")
    .eq("id", id)
    .eq("status", "published")
    .eq("is_public", true)
    .single();

  if (error || !data) return null;
  return data as Ebook;
}

/* ------------------------------- admin CRUD ------------------------------ */

export async function listAllEbooks(): Promise<(Ebook & { files?: EbookFileMeta[] })[]> {
  const sb = getServerSupabase();
  if (!sb) return [];

  const { data, error } = await sb
    .from("ebooks")
    .select("*, ebook_files(locale, file_type, file_path, cover_url, sample_url)")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return (data as Array<Ebook & { ebook_files?: EbookFileMeta[] }>).map(
    ({ ebook_files, ...ebook }) => ({ ...ebook, files: ebook_files ?? [] })
  );
}

export async function getEbookById(id: string): Promise<Ebook | null> {
  const sb = getServerSupabase();
  if (!sb) return null;

  const { data, error } = await sb.from("ebooks").select("*").eq("id", id).single();
  if (error || !data) return null;
  return data as Ebook;
}

export type EbookUpsertFields = Partial<
  Pick<
    Ebook,
    | "title"
    | "tagline"
    | "description"
    | "author"
    | "hashtags"
    | "price"
    | "cover_url"
    | "file_path"
    | "file_type"
    | "sample_url"
    | "status"
    | "is_public"
    | "purchase_scope"
  >
>;

export async function createEbook(fields: EbookUpsertFields & { title: string }): Promise<string> {
  const sb = getServerSupabase();
  if (!sb) throw new Error("Supabase is not configured");

  const { data, error } = await sb
    .from("ebooks")
    .insert({ ...fields, updated_at: new Date().toISOString() })
    .select("id")
    .single();

  if (error || !data) throw new Error(error?.message || "Failed to create ebook");
  return data.id as string;
}

export async function updateEbook(id: string, fields: EbookUpsertFields): Promise<void> {
  const sb = getServerSupabase();
  if (!sb) throw new Error("Supabase is not configured");

  const { error } = await sb
    .from("ebooks")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export async function deleteEbook(id: string): Promise<void> {
  const sb = getServerSupabase();
  if (!sb) throw new Error("Supabase is not configured");

  const { error } = await sb.from("ebooks").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/* -------------------------------- counters ------------------------------- */

async function incrementCounter(id: string, column: "view_count" | "download_count") {
  const sb = getServerSupabase();
  if (!sb) return;

  const { data } = await sb.from("ebooks").select(column).eq("id", id).single();
  if (!data) return;

  const current = Number((data as Record<string, unknown>)[column] ?? 0);
  await sb
    .from("ebooks")
    .update({ [column]: current + 1 })
    .eq("id", id);
}

export function recordEbookView(id: string) {
  return incrementCounter(id, "view_count");
}

export function recordEbookDownload(id: string) {
  return incrementCounter(id, "download_count");
}

/* --------------------------------- orders -------------------------------- */

export async function createEbookOrder(input: {
  ebook_id: string;
  session_id: string;
  email?: string | null;
  amount: number;
  currency?: string;
  locale?: string | null;
}): Promise<void> {
  const sb = getServerSupabase();
  if (!sb) return;

  await sb.from("ebook_orders").upsert(
    {
      ebook_id: input.ebook_id,
      session_id: input.session_id,
      email: input.email ?? null,
      amount: input.amount,
      currency: input.currency ?? "thb",
      locale: input.locale ?? null,
      status: "pending",
    },
    { onConflict: "session_id" }
  );
}

export async function markEbookOrderPaid(sessionId: string): Promise<EbookOrder | null> {
  const sb = getServerSupabase();
  if (!sb) return null;

  const { data } = await sb
    .from("ebook_orders")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("session_id", sessionId)
    .select("*")
    .single();

  return (data as EbookOrder | null) ?? null;
}

export async function listEbookOrders(ebookId?: string): Promise<EbookOrder[]> {
  const sb = getServerSupabase();
  if (!sb) return [];

  let query = sb
    .from("ebook_orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (ebookId) query = query.eq("ebook_id", ebookId);

  const { data, error } = await query;
  if (error || !data) return [];
  return data as EbookOrder[];
}

/* --------------------------- per-language files -------------------------- */

/**
 * File metadata safe to return to public clients (no storage paths).
 * Only locales that actually have a readable book file are listed — a row
 * that only carries a cover or sample shouldn't surface a language picker.
 */
export async function listEbookFileMeta(ebookId: string): Promise<EbookFileMeta[]> {
  const sb = getServerSupabase();
  if (!sb) return [];

  const { data, error } = await sb
    .from("ebook_files")
    .select("locale, file_type, cover_url, sample_url, file_path")
    .eq("ebook_id", ebookId);

  if (error || !data) return [];
  return (data as Array<EbookFileMeta & { file_path: string | null }>)
    .filter((row) => Boolean(row.file_path))
    .map(({ file_path: _path, ...meta }) => meta);
}

export async function listEbookFiles(ebookId: string): Promise<EbookFile[]> {
  const sb = getServerSupabase();
  if (!sb) return [];

  const { data, error } = await sb
    .from("ebook_files")
    .select("*")
    .eq("ebook_id", ebookId);

  if (error || !data) return [];
  return data as EbookFile[];
}

export async function upsertEbookFile(
  ebookId: string,
  locale: EbookLocale,
  fields: {
    file_path?: string;
    file_type?: string;
    cover_url?: string;
    sample_url?: string;
  }
): Promise<void> {
  const sb = getServerSupabase();
  if (!sb) throw new Error("Supabase is not configured");

  const { error } = await sb.from("ebook_files").upsert(
    {
      ebook_id: ebookId,
      locale,
      ...fields,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "ebook_id,locale" }
  );

  if (error) throw new Error(error.message);
}

/**
 * Picks the storage path for a requested locale, falling back to the legacy
 * single `ebooks.file_path` column when no per-language file exists.
 */
export async function resolveEbookFilePath(
  ebook: Ebook,
  locale?: string | null
): Promise<{ file_path: string; file_type: string } | null> {
  const files = await listEbookFiles(ebook.id);
  const withFile = files.filter((f) => Boolean(f.file_path));

  if (locale) {
    const match = withFile.find((f) => f.locale === locale);
    if (match?.file_path) return { file_path: match.file_path, file_type: match.file_type };
    return null;
  }

  const first = withFile[0];
  if (first?.file_path) {
    return { file_path: first.file_path, file_type: first.file_type };
  }

  if (ebook.file_path) {
    return { file_path: ebook.file_path, file_type: ebook.file_type };
  }
  return null;
}

/* --------------------------------- storage -------------------------------- */

/** Public URL for cover images / free samples stored in the public bucket. */
export function getEbookAssetPublicUrl(path: string): string | null {
  const sb = getServerSupabase();
  if (!sb) return null;

  const { data } = sb.storage.from(EBOOK_ASSETS_BUCKET).getPublicUrl(path);
  return data?.publicUrl ?? null;
}

/** Short-lived signed URL for a private book file (PDF/EPUB). */
export async function createEbookFileSignedUrl(
  path: string,
  options?: { download?: string }
): Promise<string | null> {
  const sb = getServerSupabase();
  if (!sb) return null;

  const { data, error } = await sb.storage
    .from(EBOOK_FILES_BUCKET)
    .createSignedUrl(path, EBOOK_SIGNED_URL_TTL_SECONDS, options);

  if (error || !data) return null;
  return data.signedUrl;
}
