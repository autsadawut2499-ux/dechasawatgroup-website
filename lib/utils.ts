import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

/** Turns a title into a URL-friendly slug (keeps Thai characters readable in the URL). */
export function slugify(input: string) {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9ก-๙\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return base || generateId("post");
}

export function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString("th-TH", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

/**
 * Turns hash-only nav links (e.g. "#services") into absolute homepage paths
 * ("/#services") so they still work when the user is on a subpage like /blog.
 * Absolute paths, external URLs, and mailto/tel links are left unchanged.
 */
export function resolveNavHref(href: string) {
  const trimmed = href.trim();
  if (!trimmed) return "/";
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:")
  ) {
    return trimmed;
  }
  if (trimmed.startsWith("#")) {
    return `/${trimmed}`;
  }
  return trimmed;
}

/** True for http(s) links that should open in a new tab from the site nav. */
export function isExternalNavHref(href: string) {
  const resolved = resolveNavHref(href);
  return resolved.startsWith("http://") || resolved.startsWith("https://");
}

/**
 * Converts a portfolio project URL into an iframe-friendly embed URL.
 * Canva design "view" links need the `?embed` flag; other https URLs are
 * returned as-is so they can still be attempted inside an iframe.
 */
export function toPortfolioEmbedUrl(url: string) {
  const trimmed = url.trim();
  if (!trimmed) return "";

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();

    // Canva design share/view links → official embed endpoint
    if (host.includes("canva.com") && parsed.pathname.includes("/design/")) {
      let path = parsed.pathname.replace(/\/+$/, "");
      if (!/\/view$/i.test(path)) {
        path = `${path}/view`;
      }
      parsed.pathname = path;
      parsed.searchParams.set("embed", "");
      // Canva expects `?embed` (no value), not `?embed=`
      return parsed
        .toString()
        .replace(/\?embed=&/, "?embed&")
        .replace(/\?embed=$/, "?embed")
        .replace(/&embed=$/, "&embed");
    }

    // Published Canva sites / regular project URLs — embed as-is
    return parsed.toString();
  } catch {
    return trimmed;
  }
}

export interface PortfolioEmbedInfo {
  /** iframe src that Canva (and similar) allow to be embedded. */
  embedSrc: string | null;
  /** URL for "open in new tab" / CTA. */
  openUrl: string | null;
}

/**
 * Accepts either a plain URL or a full Canva-style HTML embed snippet
 * (`<iframe src="...">` / wrapping `<div>`), and returns a safe iframe src
 * plus an openable URL. Non-embeddable plain website URLs return embedSrc=null
 * so the modal can fall back to the cover image + link button (avoids blank
 * white iframes blocked by X-Frame-Options).
 */
export function parsePortfolioEmbed(input: string): PortfolioEmbedInfo {
  const trimmed = input.trim();
  if (!trimmed) return { embedSrc: null, openUrl: null };

  const iframeSrcMatch = trimmed.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i);
  if (iframeSrcMatch?.[1]) {
    const src = iframeSrcMatch[1].trim();
    let openUrl = src;
    try {
      const parsed = new URL(src);
      parsed.searchParams.delete("embed");
      openUrl = parsed.toString();
    } catch {
      // keep src
    }
    return { embedSrc: src, openUrl };
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const embedUrl = toPortfolioEmbedUrl(trimmed);
      const host = new URL(trimmed).hostname.toLowerCase();
      const isCanvaEmbed =
        host.includes("canva.com") &&
        (/[?&]embed\b/i.test(embedUrl) || /\/view\b/i.test(embedUrl) || /\/design\//i.test(embedUrl));
      const isCanvaSite = host.endsWith("canva.site") || host.includes(".my.canva.site");
      return {
        // Only auto-iframe hosts that officially support embedding.
        embedSrc: isCanvaEmbed || isCanvaSite ? embedUrl : null,
        openUrl: trimmed,
      };
    } catch {
      return { embedSrc: null, openUrl: trimmed };
    }
  }

  return { embedSrc: null, openUrl: null };
}
