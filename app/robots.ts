import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/**
 * Explicitly allow Meta/Facebook (and other common social) crawlers so the
 * Sharing Debugger / link previews are never told the site is robots-blocked.
 * `/admin` stays disallowed for general bots.
 *
 * Note: a Facebook Debugger 403 with "could be due to robots.txt" is often a
 * misleading hint — if curl with the facebookexternalhit UA returns 200, the
 * block is usually Vercel edge DDoS mitigation on Meta's IP ranges, not this
 * file. Explicit Allow rules below still help clear robots.txt cache (up to
 * ~24h) and remove that false positive signal.
 */
export default function robots(): MetadataRoute.Robots {
  const socialCrawlers = [
    "facebookexternalhit",
    "Facebot",
    "meta-externalagent",
    "meta-externalfetcher",
    "Meta-ExternalAgent",
    "Meta-ExternalFetcher",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api", "/editor", "/preview", "/ebook/success", "/ebook/open"],
      },
      ...socialCrawlers.map((userAgent) => ({
        userAgent,
        allow: "/",
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
