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

function metaPath(slug: string) {
  return path.join(SITES_DIR, `${slug}.json`);
}

export interface SiteMetadata {
  business_name: string;
  business_type: string;
  color_theme: string;
  user_custom_notes?: string;
}

export interface SiteRecord extends SiteMetadata {
  id?: string;
  subdomain: string;
  custom_slug: string | null;
  html: string;
  status: "draft" | "published" | "unpublished";
  plan?: string | null;
  stripe_subscription_id?: string | null;
  paid_at?: string | null;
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
        status: "draft",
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
  const meta = { ...metadata, subdomain, custom_slug: slug, status: "published" };
  await fs.writeFile(filePath(subdomain), html, "utf-8");
  await fs.writeFile(metaPath(subdomain), JSON.stringify(meta), "utf-8");
  if (slug !== subdomain) {
    await fs.writeFile(filePath(slug), html, "utf-8");
    await fs.writeFile(metaPath(slug), JSON.stringify(meta), "utf-8");
  }
}

export async function getGeneratedSite(slug: string, preview = false): Promise<string | null> {
  if (supabase) {
    const query = supabase
      .from("generated_sites")
      .select("html, status")
      .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`)
      .single();

    const { data, error } = await query;
    if (error || !data) return null;

    if (!preview && data.status !== "published") {
      return null;
    }

    return data.html;
  }

  try {
    return await fs.readFile(filePath(slug), "utf-8");
  } catch {
    return null;
  }
}

export async function getSiteStatus(slug: string): Promise<SiteRecord | null> {
  if (supabase) {
    const { data, error } = await supabase
      .from("generated_sites")
      .select(
        "subdomain, custom_slug, business_name, business_type, color_theme, user_custom_notes, html, status, plan, stripe_subscription_id, paid_at"
      )
      .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`)
      .single();

    if (error || !data) return null;
    return data as unknown as SiteRecord;
  }

  try {
    const raw = await fs.readFile(metaPath(slug), "utf-8");
    const meta = JSON.parse(raw);
    const html = await fs.readFile(filePath(slug), "utf-8");
    return { ...meta, html, status: "published" as const };
  } catch {
    return null;
  }
}

export async function publishSite(
  slug: string,
  plan: string,
  stripeSubscriptionId?: string,
  stripeCustomerId?: string
) {
  if (supabase) {
    const { error } = await supabase
      .from("generated_sites")
      .update({
        status: "published",
        plan,
        stripe_subscription_id: stripeSubscriptionId,
        stripe_customer_id: stripeCustomerId,
        paid_at: new Date().toISOString(),
      })
      .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`);

    if (error) throw new Error(error.message);
    return;
  }

  // File fallback is already treated as published
  try {
    const raw = await fs.readFile(metaPath(slug), "utf-8");
    const meta = JSON.parse(raw);
    meta.status = "published";
    meta.plan = plan;
    await fs.writeFile(metaPath(slug), JSON.stringify(meta), "utf-8");
  } catch {
    // ignored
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
