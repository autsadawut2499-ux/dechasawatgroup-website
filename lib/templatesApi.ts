import { supabase } from "@/lib/supabaseClient";
import { isSubdomainAvailable, saveGeneratedSite } from "@/lib/generatedSitesApi";

export interface Template {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  thumbnail_url: string | null;
  price: number;
  status: string;
  data_json: Record<string, unknown> | null;
  html: string | null;
  created_at: string;
  updated_at: string;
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

export async function getTemplateHtml(id: string): Promise<string | null> {
  const template = await getTemplate(id);
  return template?.html ?? null;
}

export async function cloneTemplateToSite(
  templateId: string,
  subdomain: string,
  overrides: {
    business_name: string;
    customer_phone: string;
    default_locale?: "th" | "en";
  }
): Promise<{ subdomain: string; preview_url: string; url: string }> {
  if (!supabase) {
    throw new Error("Supabase is not configured");
  }

  const template = await getTemplate(templateId);
  if (!template) {
    throw new Error("Template not found or not published");
  }

  const cleanSubdomain = subdomain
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
    business_name: overrides.business_name,
    business_type: template.category ?? "general",
    color_theme: "default",
    customer_phone: overrides.customer_phone,
    default_locale: overrides.default_locale ?? "th",
    template_id: templateId,
  });

  const siteUrl = `https://${cleanSubdomain}.dechasawatgroup.com`;
  const previewUrl = `/site/${cleanSubdomain}?preview=1`;

  return {
    subdomain: cleanSubdomain,
    preview_url: previewUrl,
    url: siteUrl,
  };
}
