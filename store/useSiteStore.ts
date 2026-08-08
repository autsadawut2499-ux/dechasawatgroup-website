"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEFAULT_SITE_CONTENT } from "@/lib/defaultData";
import { mergeNavbarWithDefaults } from "@/lib/siteSettingsMapping";
import { safeLocalStorage } from "@/lib/storage";
import type {
  PortfolioItem,
  PricingPlan,
  ServiceItem,
  SiteContent,
  SectionSettings,
} from "@/lib/types";
import { generateId } from "@/lib/utils";

type SectionWithCards = "services" | "pricing" | "portfolio";

interface SiteStore {
  content: SiteContent;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;

  updateSectionSettings: (
    section: "hero" | "services" | "pricing" | "portfolio" | "contact",
    settings: Partial<SectionSettings>
  ) => void;
  toggleSection: (section: "hero" | "services" | "pricing" | "portfolio" | "contact") => void;
  updateHeroExtra: (
    fields: Partial<Pick<SiteContent["hero"], "description" | "primaryCta" | "secondaryCta">>
  ) => void;
  updateHeroStat: (id: string, fields: Partial<{ label: string; value: string }>) => void;
  updateContactExtra: (
    fields: Partial<Pick<SiteContent["contact"], "description" | "email" | "phone" | "address">>
  ) => void;
  updateServicesExtra: (fields: Partial<Pick<SiteContent["services"], "backgroundImages">>) => void;
  updateNavbar: (fields: Partial<SiteContent["navbar"]>) => void;
  updateFooter: (fields: Partial<SiteContent["footer"]>) => void;
  updateFloatingContact: (fields: Partial<SiteContent["floatingContact"]>) => void;

  addServiceItem: (item: Omit<ServiceItem, "id">) => void;
  updateServiceItem: (id: string, item: Partial<ServiceItem>) => void;
  deleteServiceItem: (id: string) => void;
  reorderServiceItems: (items: ServiceItem[]) => void;

  addPricingPlan: (item: Omit<PricingPlan, "id">) => void;
  updatePricingPlan: (id: string, item: Partial<PricingPlan>) => void;
  deletePricingPlan: (id: string) => void;
  reorderPricingPlans: (items: PricingPlan[]) => void;

  addPortfolioItem: (item: Omit<PortfolioItem, "id">) => void;
  updatePortfolioItem: (id: string, item: Partial<PortfolioItem>) => void;
  deletePortfolioItem: (id: string) => void;
  reorderPortfolioItems: (items: PortfolioItem[]) => void;

  resetToDefault: () => void;
}

export const useSiteStore = create<SiteStore>()(
  persist(
    (set) => ({
      content: DEFAULT_SITE_CONTENT,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),

      updateSectionSettings: (section, settings) =>
        set((state) => ({
          content: {
            ...state.content,
            [section]: { ...state.content[section], ...settings },
          } as SiteContent,
        })),

      toggleSection: (section) =>
        set((state) => ({
          content: {
            ...state.content,
            [section]: {
              ...state.content[section],
              enabled: !state.content[section].enabled,
            },
          } as SiteContent,
        })),

      updateHeroExtra: (fields) =>
        set((state) => ({
          content: { ...state.content, hero: { ...state.content.hero, ...fields } },
        })),

      updateHeroStat: (id, fields) =>
        set((state) => ({
          content: {
            ...state.content,
            hero: {
              ...state.content.hero,
              stats: state.content.hero.stats.map((s) => (s.id === id ? { ...s, ...fields } : s)),
            },
          },
        })),

      updateContactExtra: (fields) =>
        set((state) => ({
          content: { ...state.content, contact: { ...state.content.contact, ...fields } },
        })),

      updateServicesExtra: (fields) =>
        set((state) => ({
          content: { ...state.content, services: { ...state.content.services, ...fields } },
        })),

      updateNavbar: (fields) =>
        set((state) => ({
          content: { ...state.content, navbar: { ...state.content.navbar, ...fields } },
        })),

      updateFooter: (fields) =>
        set((state) => ({
          content: { ...state.content, footer: { ...state.content.footer, ...fields } },
        })),

      updateFloatingContact: (fields) =>
        set((state) => ({
          content: {
            ...state.content,
            floatingContact: { ...state.content.floatingContact, ...fields },
          },
        })),

      addServiceItem: (item) =>
        set((state) => ({
          content: {
            ...state.content,
            services: {
              ...state.content.services,
              items: [
                ...state.content.services.items,
                { ...item, id: generateId("svc") },
              ],
            },
          },
        })),

      updateServiceItem: (id, item) =>
        set((state) => ({
          content: {
            ...state.content,
            services: {
              ...state.content.services,
              items: state.content.services.items.map((s) =>
                s.id === id ? { ...s, ...item } : s
              ),
            },
          },
        })),

      deleteServiceItem: (id) =>
        set((state) => ({
          content: {
            ...state.content,
            services: {
              ...state.content.services,
              items: state.content.services.items.filter((s) => s.id !== id),
            },
          },
        })),

      reorderServiceItems: (items) =>
        set((state) => ({
          content: { ...state.content, services: { ...state.content.services, items } },
        })),

      addPricingPlan: (item) =>
        set((state) => ({
          content: {
            ...state.content,
            pricing: {
              ...state.content.pricing,
              items: [
                ...state.content.pricing.items,
                { ...item, id: generateId("pr") },
              ],
            },
          },
        })),

      updatePricingPlan: (id, item) =>
        set((state) => ({
          content: {
            ...state.content,
            pricing: {
              ...state.content.pricing,
              items: state.content.pricing.items.map((p) =>
                p.id === id ? { ...p, ...item } : p
              ),
            },
          },
        })),

      deletePricingPlan: (id) =>
        set((state) => ({
          content: {
            ...state.content,
            pricing: {
              ...state.content.pricing,
              items: state.content.pricing.items.filter((p) => p.id !== id),
            },
          },
        })),

      reorderPricingPlans: (items) =>
        set((state) => ({
          content: { ...state.content, pricing: { ...state.content.pricing, items } },
        })),

      addPortfolioItem: (item) =>
        set((state) => ({
          content: {
            ...state.content,
            portfolio: {
              ...state.content.portfolio,
              items: [
                ...state.content.portfolio.items,
                { ...item, id: generateId("pf") },
              ],
            },
          },
        })),

      updatePortfolioItem: (id, item) =>
        set((state) => ({
          content: {
            ...state.content,
            portfolio: {
              ...state.content.portfolio,
              items: state.content.portfolio.items.map((p) =>
                p.id === id ? { ...p, ...item } : p
              ),
            },
          },
        })),

      deletePortfolioItem: (id) =>
        set((state) => ({
          content: {
            ...state.content,
            portfolio: {
              ...state.content.portfolio,
              items: state.content.portfolio.items.filter((p) => p.id !== id),
            },
          },
        })),

      reorderPortfolioItems: (items) =>
        set((state) => ({
          content: { ...state.content, portfolio: { ...state.content.portfolio, items } },
        })),

      resetToDefault: () => set({ content: DEFAULT_SITE_CONTENT }),
    }),
    {
      name: "dechasawat-site-content",
      storage: createJSONStorage(() => safeLocalStorage),
      skipHydration: true,
      // Zustand's default merge does a shallow replace of top-level store
      // keys, so an older cached `content` blob (saved before a new section
      // like `pricing` existed) would wholesale replace the default content
      // and silently drop the new section, crashing anything that reads it.
      // Merging one level deeper into `content` keeps any section missing
      // from old cached data falling back to `DEFAULT_SITE_CONTENT`.
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<SiteStore> | undefined;
        const persistedContent = persisted?.content;
        return {
          ...currentState,
          ...persisted,
          content: {
            ...currentState.content,
            ...(persistedContent ?? {}),
            // Deep-merge nested sections so fields added in later schema
            // versions (e.g. services.backgroundImages, floatingContact)
            // survive an older localStorage blob.
            navbar: mergeNavbarWithDefaults({
              ...currentState.content.navbar,
              ...persistedContent?.navbar,
            }),
            hero: { ...currentState.content.hero, ...persistedContent?.hero },
            services: {
              ...currentState.content.services,
              ...persistedContent?.services,
              backgroundImages:
                persistedContent?.services?.backgroundImages ??
                currentState.content.services.backgroundImages,
              items: persistedContent?.services?.items ?? currentState.content.services.items,
            },
            pricing: {
              ...currentState.content.pricing,
              ...persistedContent?.pricing,
              items: persistedContent?.pricing?.items ?? currentState.content.pricing.items,
            },
            portfolio: {
              ...currentState.content.portfolio,
              ...persistedContent?.portfolio,
              items: persistedContent?.portfolio?.items ?? currentState.content.portfolio.items,
            },
            contact: { ...currentState.content.contact, ...persistedContent?.contact },
            footer: { ...currentState.content.footer, ...persistedContent?.footer },
            floatingContact: {
              ...currentState.content.floatingContact,
              ...persistedContent?.floatingContact,
            },
          },
        };
      },
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export type { SectionWithCards };
