import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { fetchPublishedBlogPosts } from "@/lib/blogApi";
import { fetchPublishedGeneratedSites } from "@/lib/generatedSitesApi";
import { listPublishedEbooks } from "@/lib/ebooksApi";
import { isSupabaseConfigured } from "@/lib/supabaseClient";

/**
 * Public sitemap for Next.js App Router (`/sitemap.xml`).
 *
 * Covers every crawlable public surface on this site:
 * - Static: homepage + in-page sections linked from the nav (บริการ / ราคา / ผลงาน / ติดต่อเรา)
 * - Static: blog index + templates
 * - Dynamic: every published blog post and generated customer site
 *
 * Admin, editor, preview and API routes are intentionally excluded.
 */

export const revalidate = 60;

type SitemapEntry = MetadataRoute.Sitemap[number];

/** Homepage sections that exist as `#id` anchors and appear in the public nav. */
const HOME_SECTIONS: Array<{
  path: string;
  changeFrequency: NonNullable<SitemapEntry["changeFrequency"]>;
  priority: number;
}> = [
  { path: "/#services", changeFrequency: "monthly", priority: 0.8 },
  { path: "/#pricing", changeFrequency: "monthly", priority: 0.8 },
  { path: "/#portfolio", changeFrequency: "monthly", priority: 0.7 },
  { path: "/#contact", changeFrequency: "monthly", priority: 0.7 },
];

function absoluteUrl(path = ""): string {
  if (!path || path === "/") return SITE_URL;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

async function getPublishedBlogPosts() {
  if (!isSupabaseConfigured) return [];
  try {
    return await fetchPublishedBlogPosts();
  } catch {
    return [];
  }
}

async function getPublishedGeneratedSites() {
  if (!isSupabaseConfigured) return [];
  try {
    return await fetchPublishedGeneratedSites();
  } catch {
    return [];
  }
}

async function getPublishedEbooks() {
  if (!isSupabaseConfigured) return [];
  try {
    return await listPublishedEbooks();
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, generatedSites, ebooks] = await Promise.all([
    getPublishedBlogPosts(),
    getPublishedGeneratedSites(),
    getPublishedEbooks(),
  ]);
  const now = new Date();

  const newestPostDate =
    posts.length > 0
      ? posts.reduce((latest, post) => {
          const date = new Date(post.createdAt);
          return date > latest ? date : latest;
        }, new Date(posts[0].createdAt))
      : now;

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...HOME_SECTIONS.map((section) => ({
      url: absoluteUrl(section.path),
      lastModified: now,
      changeFrequency: section.changeFrequency,
      priority: section.priority,
    })),
    {
      url: absoluteUrl("/blog"),
      lastModified: newestPostDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/legal"),
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: absoluteUrl("/appstore"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: absoluteUrl("/ebook"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/templates"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const blogEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: new Date(post.createdAt),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const generatedSiteEntries: MetadataRoute.Sitemap = generatedSites.map((site) => ({
    url: absoluteUrl(`/site/${site.subdomain}`),
    lastModified: new Date(site.updatedAt),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const ebookEntries: MetadataRoute.Sitemap = ebooks.map((ebook) => ({
    url: absoluteUrl(`/ebook/${ebook.id}`),
    lastModified: new Date(ebook.updated_at),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticEntries, ...blogEntries, ...generatedSiteEntries, ...ebookEntries];
}
