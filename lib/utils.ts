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
