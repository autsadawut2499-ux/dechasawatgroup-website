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

export default async function EbookDetailPage({ params }: PageProps) {
  const ebook = await getEbook(params.id);

  const jsonLd = ebook
    ? {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Book",
            "@id": `${SITE_URL}/ebook/${ebook.id}#book`,
            name: ebook.title,
            ...(ebook.author ? { author: { "@type": "Person", name: ebook.author } } : {}),
            ...(ebook.description ? { description: ebook.description } : {}),
            ...(ebook.tagline ? { alternativeHeadline: ebook.tagline } : {}),
            ...(ebook.cover_url ? { image: ebook.cover_url } : {}),
            bookFormat: "https://schema.org/EBook",
            url: `${SITE_URL}/ebook/${ebook.id}`,
          },
          {
            "@type": "Product",
            name: ebook.title,
            ...(ebook.cover_url ? { image: ebook.cover_url } : {}),
            description: ebook.description || ebook.tagline || "",
            offers: {
              "@type": "Offer",
              price: Number(ebook.price).toFixed(2),
              priceCurrency: "THB",
              availability: "https://schema.org/InStock",
              url: `${SITE_URL}/ebook/${ebook.id}`,
            },
          },
        ],
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          // Structured data must be inlined as raw JSON for crawlers.
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <EbookDetailClient id={params.id} />
    </>
  );
}
