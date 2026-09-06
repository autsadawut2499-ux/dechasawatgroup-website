/**
 * PWA catalog shown on /appstore.
 *
 * Each entry is an installable Progressive Web App offered as a service.
 * Add a new object here (or migrate to Supabase later if the catalog grows
 * enough to need an admin UI).
 */
export interface PwaApp {
  /** URL-safe id used for anchors. */
  id: string;
  name: string;
  tagline: string;
  description?: string;
  /** Square icon (PNG/WEBP) — Supabase Storage or any absolute/relative URL. */
  icon_url?: string;
  /** Launch URL of the PWA (what the install/open button points to). */
  url: string;
  /** Optional category chip, e.g. "ธุรกิจ", "สินค้าขายดิจิทัล". */
  category?: string;
  /** Show a "เร็ว ๆ นี้" badge and disable the button. */
  coming_soon?: boolean;
}

export const PWA_APPS: PwaApp[] = [];
