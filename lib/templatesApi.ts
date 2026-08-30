import { supabase } from "@/lib/supabaseClient";
import { isSubdomainAvailable, saveGeneratedSite } from "@/lib/generatedSitesApi";
import { getStripe, isStripeConfigured } from "@/lib/stripe";

export interface Template {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  thumbnail_url: string | null;
  price: number;
  status: string;
  is_public: boolean;
  data_json: Record<string, unknown> | null;
  html: string | null;
  created_at: string;
  updated_at: string;
}

function getRootHost() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.skynine.com";
  try {
    return new URL(siteUrl).host.replace(/^www\./, "");
  } catch {
    return "skynine.com";
  }
}

export async function listPublishedTemplates(category?: string): Promise<Template[]> {
  if (!supabase) return [];

  let query = supabase
    .from("templates")
    .select("*")
    .eq("status", "published")
    .eq("is_public", true)
    .order("created_at", { ascending: false });

  if (category) {
    query = query.eq("category", category);
  }

  const { data, error } = await query;
  if (error || !data) return [];

  return data as Template[];
}

export async function listAllTemplates(): Promise<Template[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as Template[];
}

export async function getTemplate(id: string): Promise<Template | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .eq("id", id)
    .eq("status", "published")
    .eq("is_public", true)
    .single();

  if (error || !data) return null;
  return data as Template;
}

export async function getTemplateById(id: string): Promise<Template | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) return null;
  return data as Template;
}

export async function getTemplateHtml(id: string): Promise<string | null> {
  const template = await getTemplate(id);
  return template?.html ?? null;
}

export async function updateTemplateThumbnail(id: string, thumbnailUrl: string): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured");

  const { error } = await supabase
    .from("templates")
    .update({ thumbnail_url: thumbnailUrl, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export async function cloneTemplateToSite(
  templateId: string,
  subdomain: string,
  overrides: {
    business_name: string;
    customer_phone: string;
    default_locale?: "th" | "en";
  },
  sessionId?: string
): Promise<{ subdomain: string; preview_url: string; url: string }> {
  if (!supabase) {
    throw new Error("Supabase is not configured");
  }

  const template = await getTemplate(templateId);
  if (!template) {
    throw new Error("Template not found or not published");
  }

  if (template.price > 0) {
    if (!sessionId) {
      throw new Error("Payment session is required for paid templates");
    }
    if (!isStripeConfigured()) {
      throw new Error("Stripe is not configured");
    }
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== "paid") {
      throw new Error("Payment has not been completed");
    }
    if (session.metadata?.templateId !== templateId) {
      throw new Error("Payment session does not match the selected template");
    }
  }

  let siteSubdomain = subdomain;
  let siteOverrides = { ...overrides };

  if (sessionId) {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    siteSubdomain = session.metadata?.subdomain || subdomain;
    siteOverrides = {
      business_name: session.metadata?.business_name || overrides.business_name,
      customer_phone: session.metadata?.customer_phone || overrides.customer_phone,
      default_locale: (session.metadata?.default_locale as "th" | "en" | undefined) ||
        overrides.default_locale,
    };
  }

  const cleanSubdomain = siteSubdomain
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, "")
    .replace(/--+/g, "-");

  if (!cleanSubdomain) {
    throw new Error("Invalid subdomain");
  }

  const available = await isSubdomainAvailable(cleanSubdomain);
  if (!available) {
    throw new Error("Subdomain is already taken");
  }

  const html = template.html ?? "";

  await saveGeneratedSite(cleanSubdomain, html, {
    business_name: siteOverrides.business_name,
    business_type: template.category ?? "general",
    color_theme: "default",
    customer_phone: siteOverrides.customer_phone,
    default_locale: siteOverrides.default_locale ?? "th",
    template_id: templateId,
  });

  const rootHost = getRootHost();
  const siteUrl = `https://${cleanSubdomain}.${rootHost}`;
  const previewUrl = `/site/${cleanSubdomain}?preview=1`;

  return {
    subdomain: cleanSubdomain,
    preview_url: previewUrl,
    url: siteUrl,
  };
}
