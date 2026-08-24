import { promises as fs } from "fs";
import path from "path";
import { supabase } from "@/lib/supabaseClient";

const SITES_DIR = path.join(process.cwd(), "private", "generated-sites");

async function ensureDir() {
  try {
    await fs.mkdir(SITES_DIR, { recursive: true });
  } catch {
    // ignored
  }
}

function filePath(slug: string) {
  return path.join(SITES_DIR, `${slug}.html`);
}

export interface SiteMetadata {
  business_name: string;
  business_type: string;
  color_theme: string;
  user_custom_notes?: string;
}

export async function saveGeneratedSite(
  subdomain: string,
  html: string,
  metadata?: SiteMetadata,
  customSlug?: string
) {
  const slug = customSlug?.trim() || subdomain;

  if (supabase) {
    const { error } = await supabase.from("generated_sites").upsert(
      {
        subdomain,
        custom_slug: slug,
        html,
        business_name: metadata?.business_name ?? "",
        business_type: metadata?.business_type ?? "",
        color_theme: metadata?.color_theme ?? "",
        user_custom_notes: metadata?.user_custom_notes,
      },
      { onConflict: "subdomain" }
    );

    if (error) throw new Error(error.message);
    return;
  }

  await ensureDir();
  await fs.writeFile(filePath(subdomain), html, "utf-8");
  if (slug !== subdomain) {
    await fs.writeFile(filePath(slug), html, "utf-8");
  }
}

export async function getGeneratedSite(slug: string): Promise<string | null> {
  if (supabase) {
    const { data, error } = await supabase
      .from("generated_sites")
      .select("html")
      .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`)
      .single();

    if (error || !data) return null;
    return data.html;
  }

  try {
    const primary = await fs.readFile(filePath(slug), "utf-8");
    return primary;
  } catch {
    return null;
  }
}

export async function isSubdomainAvailable(subdomain: string): Promise<boolean> {
  if (supabase) {
    const { data } = await supabase
      .from("generated_sites")
      .select("subdomain")
      .eq("subdomain", subdomain)
      .single();

    return !data;
  }

  try {
    await fs.access(filePath(subdomain));
    return false;
  } catch {
    return true;
  }
}
