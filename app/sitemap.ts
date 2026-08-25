import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { fetchPublishedBlogPosts } from "@/lib/blogApi";
import { fetchPublishedStoreProducts } from "@/lib/storeApi";
import { fetchPublishedGeneratedSites } from "@/lib/generatedSitesApi";
import { isSupabaseConfigured } from "@/lib/supabaseClient";

/**
 * Public sitemap for Next.js App Router (`/sitemap.xml`).
 *
 * Covers every crawlable public surface on this site:
 * - Static: homepage + in-page sections linked from the nav (บริการ / ราคา / ผลงาน / ติดต่อเรา)
 * - Static: blog index + digital store
 * - Dynamic: every published blog post, store product and generated customer site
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

async function getPublishedStoreProducts() {
  if (!isSupabaseConfigured) return [];
  try {
    return await fetchPublishedStoreProducts();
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

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, storeProducts, generatedSites] = await Promise.all([
    getPublishedBlogPosts(),
    getPublishedStoreProducts(),
    getPublishedGeneratedSites(),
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
      url: absoluteUrl("/store"),
      lastModified: now,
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
      url: absoluteUrl("/editor"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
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

  const storeEntries: MetadataRoute.Sitemap = storeProducts.map((product) => ({
    url: absoluteUrl(`/store/${product.slug}`),
    lastModified: new Date(product.updatedAt || product.createdAt),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const generatedSiteEntries: MetadataRoute.Sitemap = generatedSites.map((site) => ({
    url: absoluteUrl(`/site/${site.subdomain}`),
    lastModified: new Date(site.updatedAt),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticEntries, ...blogEntries, ...storeEntries, ...generatedSiteEntries];
}
