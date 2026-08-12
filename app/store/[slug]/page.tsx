import type { Metadata } from "next";
import { StoreProductDetailClient } from "@/components/store/StoreProductDetailClient";
import { fetchPublishedStoreProductBySlug } from "@/lib/storeApi";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import { SITE_URL, buildSocialMetadata, toAbsoluteHttpsUrl } from "@/lib/seo";

interface StoreDetailPageProps {
  params: { slug: string };
}

function safeDecodeSlug(raw: string) {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

async function getProduct(slug: string) {
  if (!isSupabaseConfigured) return null;
  try {
    return await fetchPublishedStoreProductBySlug(slug);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: StoreDetailPageProps): Promise<Metadata> {
  const slug = safeDecodeSlug(params.slug);
  const product = await getProduct(slug);
  if (!product) return { title: "ไม่พบสินค้า" };

  const url = `${SITE_URL}/store/${product.slug}`;
  const social = buildSocialMetadata({
    title: product.name,
    description: product.shortIntro,
    url,
    images: product.thumbnailUrl ? [toAbsoluteHttpsUrl(product.thumbnailUrl)] : undefined,
  });

  return {
    title: product.name,
    description: product.shortIntro,
    alternates: { canonical: url },
    openGraph: social.openGraph,
    twitter: social.twitter,
  };
}

export default async function StoreProductDetailPage({ params }: StoreDetailPageProps) {
  const slug = safeDecodeSlug(params.slug);
  const product = await getProduct(slug);

  return <StoreProductDetailClient slug={slug} initialProduct={product} />;
}
