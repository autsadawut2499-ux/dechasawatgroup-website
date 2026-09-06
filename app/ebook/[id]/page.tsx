import type { Metadata } from "next";
import { EbookDetailClient } from "@/components/ebook/EbookDetailClient";
import { getEbook } from "@/lib/ebooksApi";
import { SITE_URL, SITE_NAME, buildSocialMetadata } from "@/lib/seo";

interface PageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const ebook = await getEbook(params.id);
  const title = ebook ? `E-BOOK: ${ebook.title}` : "E-BOOK";
  const description = ebook?.tagline || ebook?.description || `E-Book จาก ${SITE_NAME}`;
  const url = `${SITE_URL}/ebook/${params.id}`;

  const social = buildSocialMetadata({
    title: `${title} | ${SITE_NAME}`,
    description,
    url,
    images: ebook?.cover_url ? [ebook.cover_url] : undefined,
  });

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: social.openGraph,
    twitter: social.twitter,
  };
}

export default function EbookDetailPage({ params }: PageProps) {
  return <EbookDetailClient id={params.id} />;
}
