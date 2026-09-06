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
  status: "pending" | "paid" | "refunded" | string;
  created_at: string;
  paid_at: string | null;
}

export const EBOOK_ASSETS_BUCKET = "ebook-assets";
export const EBOOK_FILES_BUCKET = "ebook-files";
/** Signed URLs live for 10 minutes — long enough to start reading/downloading. */
export const EBOOK_SIGNED_URL_TTL_SECONDS = 600;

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

export async function listAllEbooks(): Promise<Ebook[]> {
  const sb = getServerSupabase();
  if (!sb) return [];

  const { data, error } = await sb
    .from("ebooks")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as Ebook[];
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
