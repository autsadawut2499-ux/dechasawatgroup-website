import type { Metadata } from "next";
import { BlogDetailPageClient } from "@/components/blog/BlogDetailPageClient";
import { fetchPublishedBlogPostBySlug } from "@/lib/blogApi";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import { SITE_URL, SITE_NAME } from "@/lib/seo";

interface BlogDetailPageProps {
  params: { slug: string };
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
  const slug = decodeURIComponent(params.slug);
  const post = await getPost(slug);

  if (!post) {
    return { title: "ไม่พบบทความ" };
  }

  const url = `${SITE_URL}/blog/${post.slug}`;
  const image = post.featuredImageUrl || post.coverImageUrl;

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.createdAt,
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: post.title,
      description: post.excerpt,
      images: image ? [image] : undefined,
    },
  };
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const slug = decodeURIComponent(params.slug);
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
      <BlogDetailPageClient slug={slug} />
    </>
  );
}
