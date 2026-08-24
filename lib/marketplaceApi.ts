import crypto from "crypto";
import { supabase } from "@/lib/supabaseClient";
import { SITE_OG_IMAGE_URL, SITE_URL } from "@/lib/seo";

const ROOT_URL = (process.env.NEXT_PUBLIC_SITE_URL || SITE_URL).replace(/\/$/, "");

export interface MarketplaceListingInput {
  price: number;
  currency?: string;
  locale?: "th" | "en";
  author_name?: string;
  short_intro?: string;
  tags?: string[];
}

interface SiteForListing {
  id: string;
  status: "draft" | "published" | "unpublished";
  custom_slug: string | null;
  subdomain: string;
  business_name: string;
  business_type: string;
  color_theme: string;
}

async function getSiteBySlug(slug: string): Promise<SiteForListing | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("generated_sites")
    .select("id, status, custom_slug, subdomain, business_name, business_type, color_theme")
    .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`)
    .single();

  if (error || !data) return null;
  return data as unknown as SiteForListing;
}

function buildStoreSlug(siteSlug: string) {
  return `website-${siteSlug}-${crypto.randomBytes(2).toString("hex")}`;
}

function listingCopy(site: SiteForListing, shortIntro?: string) {
  const name = site.business_name || `เว็บไซต์ ${site.subdomain}`;
  const fallback = site.business_type
    ? `เว็บไซต์สำเร็จรูปสำหรับธุรกิจ ${site.business_type} สร้างด้วย SkyNine AI`
    : "เว็บไซต์สำเร็จรูป สร้างด้วย SkyNine AI";
  return {
    name,
    shortIntro: shortIntro || fallback,
    tags: [site.business_type, site.color_theme].filter(Boolean),
  };
}

export async function updateMarketplaceListing(slug: string) {
  if (!supabase) return;

  const site = await getSiteBySlug(slug);
  if (!site || site.status !== "published") return;

  const siteSlug = site.custom_slug || site.subdomain;
  const demoUrl = `${ROOT_URL}/site/${siteSlug}`;
  const { name, shortIntro, tags } = listingCopy(site);

  const { data: listing } = await supabase
    .from("marketplace_listings")
    .select("id, store_product_id")
    .eq("site_id", site.id)
    .single();

  if (listing?.store_product_id) {
    await supabase
      .from("store_products")
      .update({
        name,
        short_intro: shortIntro,
        live_demo_url: demoUrl,
        thumbnail_url: SITE_OG_IMAGE_URL,
        tags,
        updated_at: new Date().toISOString(),
      })
      .eq("id", listing.store_product_id);

    await supabase
      .from("marketplace_listings")
      .update({
        short_intro: shortIntro,
        tags,
        updated_at: new Date().toISOString(),
      })
      .eq("id", listing.id);
  }
}

export async function publishSiteToMarketplace(slug: string, input: MarketplaceListingInput) {
  if (!supabase) throw new Error("Supabase is not configured");

  const site = await getSiteBySlug(slug);
  if (!site) throw new Error("ไม่พบเว็บไซต์ที่ต้องการลงขาย");
  if (site.status !== "published") throw new Error("เว็บไซต์ต้อง Publish ก่อนจึงสามารถขายบน Marketplace ได้");

  const existing = await supabase
    .from("marketplace_listings")
    .select("id, store_product_id")
    .eq("site_id", site.id)
    .single();

  const siteSlug = site.custom_slug || site.subdomain;
  const demoUrl = `${ROOT_URL}/site/${siteSlug}${input.locale && input.locale !== "th" ? `?lang=${input.locale}` : ""}`;
  const { name, shortIntro, tags } = listingCopy(site, input.short_intro);
  const productTags = input.tags || tags;

  if (existing?.data?.store_product_id) {
    const productId = existing.data.store_product_id;

    await supabase
      .from("store_products")
      .update({
        name,
        short_intro: shortIntro,
        live_demo_url: demoUrl,
        thumbnail_url: SITE_OG_IMAGE_URL,
        price: input.price,
        is_free: input.price === 0,
        currency: input.currency || "THB",
        tags: productTags,
        published: true,
        updated_at: new Date().toISOString(),
      })
      .eq("id", productId);

    await supabase
      .from("marketplace_listings")
      .update({
        price: input.price,
        currency: input.currency || "THB",
        status: "published",
        short_intro: shortIntro,
        tags: productTags,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existing.data.id);

    return { productId, storeSlug: productId, demoUrl };
  }

  const storeSlug = buildStoreSlug(siteSlug);

  const { data: product, error: productError } = await supabase
    .from("store_products")
    .insert({
      slug: storeSlug,
      name,
      category: "website",
      author_name: input.author_name || "",
      price: input.price,
      is_free: input.price === 0,
      currency: input.currency || "THB",
      short_intro: shortIntro,
      thumbnail_url: SITE_OG_IMAGE_URL,
      live_demo_url: demoUrl,
      tags: productTags,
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
    short_intro: shortIntro,
    tags: productTags,
  });

  if (listingError) throw new Error(listingError.message);

  return { productId: product.id, storeSlug, demoUrl };
}
