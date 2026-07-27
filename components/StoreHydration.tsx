"use client";

import { useEffect } from "react";
import { useSiteStore } from "@/store/useSiteStore";
import { useMessagesStore } from "@/store/useMessagesStore";
import { useBlogStore } from "@/store/useBlogStore";
import { useSiteSettingsSync } from "@/hooks/useSiteSettingsSync";

/**
 * Triggers zustand persist rehydration after mount so the server-rendered
 * HTML (default content) always matches the first client render, avoiding
 * hydration mismatches. Real localStorage data is applied right after.
 * Also starts the Supabase site-settings sync (navbar/hero/section
 * toggles/contact/footer), which overlays remote data once it loads and
 * is a no-op when Supabase env vars are not configured.
 */
export function StoreHydration() {
  useEffect(() => {
    useSiteStore.persist.rehydrate();
    useMessagesStore.persist.rehydrate();
    useBlogStore.persist.rehydrate();
  }, []);

  useSiteSettingsSync();

  return null;
}
