import { promises as fs } from "fs";
import path from "path";
import { supabase } from "@/lib/supabaseClient";
import { publishSiteToMarketplace, updateMarketplaceListing } from "@/lib/marketplaceApi";
import { getPlanById } from "@/lib/pricing";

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
  customer_email?: string;
  customer_name?: string;
  customer_phone?: string;
  default_locale?: "th" | "en";
  template_id?: string;
}

export interface SiteRecord extends SiteMetadata {
  id?: string;
  subdomain: string;
  custom_slug: string | null;
  html: string;
  status: "draft" | "published" | "unpublished";
  plan?: string | null;
  tokens_quota?: number | null;
  tokens_used?: number | null;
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
    const { data: existing } = await supabase
      .from("generated_sites")
      .select("status")
      .or(`subdomain.eq.${subdomain},custom_slug.eq.${slug}`)
      .single();

    const keepPublished = existing?.status === "published";

    const { error } = await supabase.from("generated_sites").upsert(
      {
        subdomain,
        custom_slug: slug,
        html,
        status: keepPublished ? "published" : "draft",
        business_name: metadata?.business_name ?? "",
        business_type: metadata?.business_type ?? "",
        color_theme: metadata?.color_theme ?? "",
        user_custom_notes: metadata?.user_custom_notes,
        customer_email: metadata?.customer_email,
        customer_name: metadata?.customer_name,
        customer_phone: metadata?.customer_phone,
        default_locale: metadata?.default_locale ?? "th",
        template_id: metadata?.template_id,
      },
      { onConflict: "subdomain" }
    );

    if (error) throw new Error(error.message);

    if (keepPublished) {
      // Keep the Digital Marketplace listing in sync when content/branding is updated
      await updateMarketplaceListing(subdomain).catch(() => null);
    }

    return;
  }

  await ensureDir();
  const meta = {
    ...metadata,
    subdomain,
    custom_slug: slug,
    status: "published",
    default_locale: metadata?.default_locale ?? "th",
  };
  await fs.writeFile(filePath(subdomain), html, "utf-8");
  await fs.writeFile(metaPath(subdomain), JSON.stringify(meta), "utf-8");
  if (slug !== subdomain) {
    await fs.writeFile(filePath(slug), html, "utf-8");
    await fs.writeFile(metaPath(slug), JSON.stringify(meta), "utf-8");
  }
}

export async function getGeneratedSite(
  slug: string,
  preview = false,
  locale?: "th" | "en"
): Promise<string | null> {
  if (supabase) {
    const { data: site, error } = await supabase
      .from("generated_sites")
      .select("id, html, status, default_locale")
      .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`)
      .single();

    if (error || !site) return null;

    if (!preview && site.status !== "published") {
      return null;
    }

    const targetLocale = locale || site.default_locale || "th";
    if (targetLocale && targetLocale !== (site.default_locale || "th")) {
      const { data: translation } = await supabase
        .from("generated_site_locales")
        .select("html")
        .eq("site_id", site.id)
        .eq("locale", targetLocale)
        .single();

      if (translation?.html) return translation.html;
    }

    return site.html;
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
        "id, subdomain, custom_slug, business_name, business_type, color_theme, user_custom_notes, customer_email, customer_name, customer_phone, default_locale, html, status, plan, stripe_subscription_id, paid_at"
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

export async function saveSiteLocale(
  slug: string,
  locale: "th" | "en",
  html: string
) {
  if (!supabase) throw new Error("Supabase is not configured");

  const { data: site } = await supabase
    .from("generated_sites")
    .select("id, default_locale")
    .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`)
    .single();

  if (!site) throw new Error("Site not found");

  const { error } = await supabase.from("generated_site_locales").upsert(
    {
      site_id: site.id,
      locale,
      html,
      business_name: "",
      business_type: "",
      color_theme: "",
    },
    { onConflict: "site_id,locale" }
  );

  if (error) throw new Error(error.message);
}

export async function getSiteOwnerPhone(slug: string): Promise<string | null> {
  const record = await getSiteStatus(slug);
  return record?.customer_phone?.trim() || null;
}

export async function updateGeneratedSiteHtml(slug: string, html: string) {
  if (supabase) {
    const { data: existing } = await supabase
      .from("generated_sites")
      .select("status")
      .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`)
      .single();

    const { error } = await supabase
      .from("generated_sites")
      .update({ html })
      .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`);

    if (error) throw new Error(error.message);

    if (existing?.status === "published") {
      await updateMarketplaceListing(slug).catch(() => null);
    }
    return;
  }

  // Fallback: local filesystem
  await ensureDir();
  const record = await getSiteStatus(slug);
  if (!record) throw new Error("Site not found");

  const targetSlug = record.subdomain || slug;
  const file = filePath(targetSlug);
  await fs.writeFile(file, html, "utf-8");
  if (record.custom_slug && record.custom_slug !== targetSlug) {
    await fs.writeFile(filePath(record.custom_slug), html, "utf-8");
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

    // Auto-list the published 5-page site in the Digital Marketplace as a free showroom item
    await publishSiteToMarketplace(slug, { price: 0 }).catch(() => null);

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

export async function fetchPublishedGeneratedSites(): Promise<
  { subdomain: string; updatedAt: string }[]
> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("generated_sites")
    .select("subdomain, created_at")
    .eq("status", "published");

  if (error || !data) return [];

  return (data as { subdomain: string; created_at: string }[]).map((site) => ({
    subdomain: site.subdomain,
    updatedAt: site.created_at,
  }));
}

export async function getSiteTokens(
  slug: string
): Promise<{ quota: number | null; used: number } | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("generated_sites")
    .select("tokens_quota, tokens_used")
    .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`)
    .single();
  if (error) {
    console.error("getSiteTokens error:", error.message);
    return null;
  }
  return { quota: data?.tokens_quota ?? null, used: data?.tokens_used ?? 0 };
}

export async function setSiteTokenPlan(slug: string, planId: string) {
  if (!supabase) return;
  const plan = getPlanById(planId);
  if (!plan) throw new Error("ไม่พบแพ็กเกจทีเลือก");

  const { data: existing } = await supabase
    .from("generated_sites")
    .select("tokens_quota")
    .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`)
    .single();

  const quota = existing?.tokens_quota ?? plan.tokens;
  const { error } = await supabase
    .from("generated_sites")
    .update({ plan: planId, tokens_quota: quota })
    .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`);

  if (error) throw new Error(error.message);
}

export async function addSiteTokensUsed(slug: string, amount: number) {
  if (!supabase) return;
  const current = await getSiteTokens(slug);
  if (!current) return;

  const next = (current.used || 0) + amount;
  const { error } = await supabase
    .from("generated_sites")
    .update({ tokens_used: next })
    .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`);

  if (error) throw new Error(error.message);
}
