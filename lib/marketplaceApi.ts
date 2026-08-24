import crypto from "crypto";
import { supabase } from "@/lib/supabaseClient";
import { getSiteStatus } from "@/lib/generatedSitesApi";

const ROOT_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.dechasawatgroup.com").replace(/\/$/, "");

export interface MarketplaceListingInput {
  price: number;
  currency?: string;
  locale?: "th" | "en";
  author_name?: string;
  short_intro?: string;
  tags?: string[];
}

export async function publishSiteToMarketplace(slug: string, input: MarketplaceListingInput) {
  if (!supabase) throw new Error("Supabase is not configured");

  const site = await getSiteStatus(slug);
  if (!site || !site.id) throw new Error("ไม่พบเว็บไซต์ที่ต้องการลงขาย");
  if (site.status !== "published") throw new Error("เว็บไซต์ต้อง Publish ก่อนจึงสามารถขายบน Marketplace ได้");

  const siteSlug = site.custom_slug || site.subdomain;
  const storeSlug = `website-${siteSlug}-${crypto.randomBytes(2).toString("hex")}`;
  const demoUrl = `${ROOT_URL}/site/${siteSlug}${input.locale && input.locale !== "th" ? `?lang=${input.locale}` : ""}`;

  const { data: product, error: productError } = await supabase
    .from("store_products")
    .insert({
      slug: storeSlug,
      name: site.business_name || `เว็บไซต์ ${site.subdomain}`,
      category: "web_app",
      author_name: input.author_name || "",
      price: input.price,
      is_free: input.price === 0,
      currency: input.currency || "THB",
      short_intro: input.short_intro || `เว็บไซต์สำเร็จรูปสำหรับธุรกิจ ${site.business_type}`,
      live_demo_url: demoUrl,
      published: true,
    })
    .select("id")
    .single();

  if (productError || !product) throw new Error(productError?.message || "ไม่สามารถสร้างสินค้าใน Marketplace ได้");

  const { error: listingError } = await supabase.from("marketplace_listings").insert({
    site_id: site.id,
    locale: input.locale || "th",
    price: input.price,
    currency: input.currency || "THB",
    status: "published",
    store_product_id: product.id,
    author_name: input.author_name || "",
    short_intro: input.short_intro || "",
    tags: input.tags || [],
  });

  if (listingError) throw new Error(listingError.message);

  return { productId: product.id, storeSlug, demoUrl };
}
