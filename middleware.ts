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
  "mail",
  "ftp",
  "cdn",
  "app",
]);

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static assets, API routes, and known app paths
  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/site/") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/icon") ||
    pathname.startsWith("/opengraph-image") ||
    pathname.startsWith("/sitemap") ||
    pathname.startsWith("/robots") ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt" ||
    pathname.includes(".") ||
    request.method !== "GET"
  ) {
    return NextResponse.next();
  }

  const host = (request.headers.get("host") || "").toLowerCase().split(":")[0];

  // Skip Vercel preview / public platform domains
  if (host.endsWith(".vercel.app") || host.endsWith(".ngrok.io")) {
    return NextResponse.next();
  }

  const parts = host.split(".").filter(Boolean);
  if (parts.length < 2) {
    return NextResponse.next();
  }

  const rootDomain = parts[parts.length - 1];
  const secondLevel = parts[parts.length - 2];
  const isLocal = rootDomain === "localhost" || rootDomain === "local";

  // Root domains like dechasawatgroup.com have no customer subdomain
  if (!isLocal && parts.length < 3) {
    return NextResponse.next();
  }

  // Local dev: client.localhost is allowed
  if (isLocal && parts.length < 2) {
    return NextResponse.next();
  }

  const subdomain = parts[0];

  // Reserved / system subdomains
  if (
    RESERVED_SUBDOMAINS.has(subdomain) ||
    secondLevel === "vercel" ||
    subdomain.length < 2
  ) {
    return NextResponse.next();
  }

  // Rewrite any path on the customer subdomain to the generated single-file HTML
  const url = request.nextUrl.clone();
  url.pathname = `/site/${subdomain}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/:path*"],
};
