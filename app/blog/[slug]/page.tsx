import type { Metadata } from "next";
import { BlogDetailPageClient } from "@/components/blog/BlogDetailPageClient";
import { fetchPublishedBlogPostBySlug } from "@/lib/blogApi";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import { SITE_URL, SITE_NAME, buildSocialMetadata, toAbsoluteHttpsUrl } from "@/lib/seo";

interface BlogDetailPageProps {
  params: { slug: string };
}

/** Next may pass a decoded or percent-encoded slug depending on the request. */
function safeDecodeSlug(raw: string) {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

async function getPost(slug: string) {
  if (!isSupabaseConfigured) return null;
  try {
    return await fetchPublishedBlogPostBySlug(slug);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: BlogDetailPageProps): Promise<Metadata> {
  const slug = safeDecodeSlug(params.slug);
  const post = await getPost(slug);

  if (!post) {
    return { title: "ไม่พบบทความ" };
  }

  const url = `${SITE_URL}/blog/${post.slug}`;
  const image = post.featuredImageUrl || post.coverImageUrl;
  const social = buildSocialMetadata({
    title: post.title,
    description: post.excerpt,
    url,
    type: "article",
    publishedTime: post.createdAt,
    images: image ? [toAbsoluteHttpsUrl(image)] : undefined,
  });

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: social.openGraph,
    twitter: social.twitter,
  };
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const slug = safeDecodeSlug(params.slug);
  const post = await getPost(slug);

  const jsonLd = post
    ? {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: post.excerpt,
        image: post.featuredImageUrl || post.coverImageUrl || undefined,
        datePublished: post.createdAt,
        dateModified: post.createdAt,
        mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
        author: { "@type": "Organization", name: SITE_NAME },
        publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <BlogDetailPageClient slug={slug} initialPost={post} />
    </>
  );
}
