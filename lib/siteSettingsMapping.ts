import type { SiteContent, SiteSettingsData } from "./types";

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
    navbar: settings.navbar,
    hero: settings.hero,
    services: { ...current.services, ...settings.services },
    pricing: { ...current.pricing, ...settings.pricing },
    portfolio: { ...current.portfolio, ...settings.portfolio },
    contact: settings.contact,
    footer: settings.footer,
    floatingContact: settings.floatingContact ?? current.floatingContact,
  };
}
