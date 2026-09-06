import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const RESERVED_SUBDOMAINS = new Set([
  "www",
  "api",
  "admin",
  "editor",
  "site",
  "store",
  "blog",
  "legal",
  "templates",
  "ebook",
  "appstore",
  "mail",
  "ftp",
  "cdn",
  "app",
  "supabase",
]);

const RESERVED_PATHS = new Set([
  "",
  "_next",
  "api",
  "site",
  "admin",
  "editor",
  "store",
  "blog",
  "legal",
  "templates",
  "ebook",
  "appstore",
  "favicon",
  "icon",
  "opengraph-image",
  "sitemap",
  "robots",
  "apple-touch-icon",
  "manifest",
]);

function getHostDomain(request: NextRequest) {
  return (request.headers.get("host") || "").toLowerCase().split(":")[0];
}

function getCustomerSubdomain(host: string) {
  const parts = host.split(".").filter(Boolean);

  if (host.endsWith(".vercel.app") || host.endsWith(".ngrok.io")) {
    return null;
  }

  const rootDomain = parts[parts.length - 1];
  const isLocal = rootDomain === "localhost" || rootDomain === "local";

  // Local dev: client.localhost (2 parts) is allowed
  if (isLocal && parts.length >= 2) {
    return RESERVED_SUBDOMAINS.has(parts[0]) ? null : parts[0];
  }

  // Custom domain: client.dechasawatgroup.com (3+ parts)
  if (parts.length < 3) return null;

  const subdomain = parts[0];
  if (RESERVED_SUBDOMAINS.has(subdomain) || subdomain.length < 2) return null;
  return subdomain;
}

function getCustomPathSlug(pathname: string) {
  const parts = pathname.split("/").filter(Boolean);

  if (parts.length !== 1) return null;

  const segment = parts[0].toLowerCase().trim();

  if (RESERVED_PATHS.has(segment) || segment.includes(".") || segment.length < 2) {
    return null;
  }

  return segment;
}

export function middleware(request: NextRequest) {
  if (request.method !== "GET") {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;
  const host = getHostDomain(request);
  const subdomain = getCustomerSubdomain(host);

  // Customer subdomain: any path (e.g. client.dechasawatgroup.com/) goes to their site
  if (subdomain) {
    const url = request.nextUrl.clone();
    url.pathname = `/site/${subdomain}`;
    return NextResponse.rewrite(url);
  }

  // Root domain: a single-segment path like /coffee or /my-shop is treated as a custom slug
  const customSlug = getCustomPathSlug(pathname);
  if (customSlug) {
    const url = request.nextUrl.clone();
    url.pathname = `/site/${customSlug}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/:path*"],
};
