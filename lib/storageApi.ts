import { supabase, isSupabaseConfigured } from "./supabaseClient";

/** Single public bucket that holds every admin-uploaded image, organized by folder (e.g. "portfolio", "services"). */
export const SITE_IMAGES_BUCKET = "site-images";

function extForFile(file: File): string {
  const fromName = file.name.split(".").pop();
  if (fromName && fromName.length <= 5 && /^[a-z0-9]+$/i.test(fromName)) return fromName.toLowerCase();
  const fromType = file.type.split("/").pop();
  return fromType || "jpg";
}

function randomId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
}

/**
 * Uploads a file to the public `site-images` Supabase Storage bucket under
 * `${folder}/` and returns its permanent public URL. Throws if Supabase (or
 * the bucket) isn't set up yet — callers should catch and surface a friendly
 * message instead of letting this bubble up as an unhandled rejection.
 */
export async function uploadSiteImage(file: File, folder: string): Promise<string> {
  if (!supabase) {
    throw new Error("Supabase client is not configured.");
  }
  const path = `${folder}/${randomId()}.${extForFile(file)}`;
  const { error } = await supabase.storage.from(SITE_IMAGES_BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;

  const { data } = supabase.storage.from(SITE_IMAGES_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

/** True when `url` points at a file previously uploaded to our own Supabase Storage bucket. */
export function isOwnStorageUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  return url.includes(`/storage/v1/object/public/${SITE_IMAGES_BUCKET}/`);
}

function pathFromPublicUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${SITE_IMAGES_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + marker.length));
}

/**
 * Best-effort cleanup of a previously uploaded image, given its public URL.
 * Silently no-ops for external URLs, data URLs, or when Supabase/the bucket
 * isn't configured — this must never block or fail the admin action that
 * triggered it (replacing/removing/deleting a card).
 */
export async function deleteSiteImageByUrl(url: string | undefined | null): Promise<void> {
  if (!supabase || !isSupabaseConfigured) return;
  const path = url ? pathFromPublicUrl(url) : null;
  if (!path) return;
  try {
    await supabase.storage.from(SITE_IMAGES_BUCKET).remove([path]);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn("[Supabase Storage] Failed to delete old image:", err);
  }
}

/** Reads a File as a base64 data URL — used as a no-backend fallback when Supabase isn't configured. */
export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}
