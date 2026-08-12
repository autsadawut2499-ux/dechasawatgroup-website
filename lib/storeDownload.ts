import { createReadStream, existsSync, statSync } from "fs";
import path from "path";
import { Readable } from "stream";
import { getServerSupabase } from "@/lib/supabaseServer";

const DOWNLOAD_ROOT = path.join(process.cwd(), "private", "store-downloads");
const LOCAL_EXTENSIONS = [".zip", ".rar", ".7z", ".pdf", ".tar.gz"] as const;

function isSafeSlug(slug: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(slug) && !slug.includes("..");
}

/** Resolve a local paid file under private/store-downloads/{slug}.* */
export function resolveLocalDownload(slug: string): { absolutePath: string; fileName: string } | null {
  if (!isSafeSlug(slug)) return null;
  for (const ext of LOCAL_EXTENSIONS) {
    const fileName = `${slug}${ext}`;
    const absolutePath = path.join(DOWNLOAD_ROOT, fileName);
    const root = path.resolve(DOWNLOAD_ROOT);
    const resolved = path.resolve(absolutePath);
    if (resolved !== root && !resolved.startsWith(root + path.sep)) {
      continue;
    }
    if (existsSync(resolved) && statSync(resolved).isFile()) {
      return { absolutePath: resolved, fileName };
    }
  }
  return null;
}

export async function resolveRemoteDownloadUrl(productId?: string | null, productSlug?: string | null) {
  const supabase = getServerSupabase();
  if (!supabase) return "";

  if (productId) {
    const { data } = await supabase
      .from("store_products")
      .select("source_file_url")
      .eq("id", productId)
      .maybeSingle();
    if (data?.source_file_url?.trim()) return data.source_file_url.trim();
  }

  if (productSlug && isSafeSlug(productSlug)) {
    const { data } = await supabase
      .from("store_products")
      .select("source_file_url")
      .eq("slug", productSlug)
      .eq("published", true)
      .maybeSingle();
    if (data?.source_file_url?.trim()) return data.source_file_url.trim();
  }

  return "";
}

export function createLocalFileStream(absolutePath: string) {
  return Readable.toWeb(createReadStream(absolutePath)) as unknown as ReadableStream;
}
