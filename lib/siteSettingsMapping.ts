import { DEFAULT_SITE_CONTENT } from "./defaultData";
import type { NavLink, SiteContent, SiteSettingsData } from "./types";

/**
 * Keeps saved navbar label/href customizations, but always includes any new
 * default menu items (by id) so shipping a new link in defaultData shows up
 * even when an older navbar blob is already stored in Supabase/localStorage.
 */
const REMOVED_NAV_IDS = new Set(["nav_digital_warehouse", "nav_digital_store"]);

function isRetiredNavLink(link: NavLink) {
  if (REMOVED_NAV_IDS.has(link.id)) return true;
  if (/marketplace\.flutterflow\.io/i.test(link.href)) return true;
  // Custom "E-BOOK" menu entries saved before the dedicated /ebook page
  // existed (e.g. pointing at the pricing/editor screens) must not survive —
  // the canonical nav_ebook default always points at /ebook.
  if (/^e-?book$/i.test(link.label.trim()) && !/^\/ebook/i.test(link.href)) return true;
  return false;
}

export function mergeNavbarWithDefaults(
  navbar: SiteContent["navbar"],
  defaults: SiteContent["navbar"] = DEFAULT_SITE_CONTENT.navbar
): SiteContent["navbar"] {
  const savedLinks: NavLink[] = Array.isArray(navbar?.links) ? navbar.links : [];
  const savedById = new Map(savedLinks.map((link) => [link.id, link]));
  const mergedDefaults = defaults.links.map((link) => {
    const saved = savedById.get(link.id);
    if (!saved) return link;
    // Keep custom labels, but never keep a retired external placeholder URL.
    if (isRetiredNavLink(saved)) return link;
    return { ...link, ...saved };
  });
  const extras = savedLinks.filter(
    (link) => !defaults.links.some((d) => d.id === link.id) && !isRetiredNavLink(link)
  );

  return {
    ...defaults,
    ...navbar,
    links: [...mergedDefaults, ...extras],
  };
}

/** Strips the item lists (managed by their own tables) before sending to Supabase. */
export function extractSettings(content: SiteContent): SiteSettingsData {
  const { services, pricing, portfolio, ...rest } = content;
  return {
    ...rest,
    services: {
      enabled: services.enabled,
      eyebrow: services.eyebrow,
      title: services.title,
      subtitle: services.subtitle,
      backgroundImages: services.backgroundImages,
    },
    pricing: {
      enabled: pricing.enabled,
      eyebrow: pricing.eyebrow,
      title: pricing.title,
      subtitle: pricing.subtitle,
    },
    portfolio: {
      enabled: portfolio.enabled,
      eyebrow: portfolio.eyebrow,
      title: portfolio.title,
      subtitle: portfolio.subtitle,
    },
  };
}

/** Merges settings fetched from Supabase back into local content, preserving item lists as-is. */
export function mergeSettingsIntoContent(current: SiteContent, settings: SiteSettingsData): SiteContent {
  return {
    ...current,
    navbar: mergeNavbarWithDefaults(settings.navbar ?? current.navbar),
    hero: settings.hero ?? current.hero,
    services: {
      ...current.services,
      ...settings.services,
      backgroundImages: settings.services?.backgroundImages ?? current.services.backgroundImages ?? [],
      items: current.services.items,
    },
    pricing: {
      ...current.pricing,
      ...settings.pricing,
      items: current.pricing.items,
    },
    portfolio: {
      ...current.portfolio,
      ...settings.portfolio,
      items: current.portfolio.items,
    },
    contact: settings.contact ?? current.contact,
    footer: settings.footer ?? current.footer,
    floatingContact: {
      ...current.floatingContact,
      ...(settings.floatingContact ?? {}),
    },
  };
}
