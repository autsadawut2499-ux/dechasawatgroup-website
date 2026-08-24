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

function filePath(subdomain: string) {
  return path.join(SITES_DIR, `${subdomain}.html`);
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
  metadata?: SiteMetadata
) {
  if (supabase) {
    const { error } = await supabase.from("generated_sites").upsert(
      {
        subdomain,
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
}

export async function getGeneratedSite(subdomain: string): Promise<string | null> {
  if (supabase) {
    const { data, error } = await supabase
      .from("generated_sites")
      .select("html")
      .eq("subdomain", subdomain)
      .single();

    if (error || !data) return null;
    return data.html;
  }

  try {
    return await fs.readFile(filePath(subdomain), "utf-8");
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
