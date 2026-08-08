"use client";

import { useEffect, useState } from "react";
import { useSiteStore } from "@/store/useSiteStore";
import { useMessagesStore } from "@/store/useMessagesStore";
import { useBlogStore } from "@/store/useBlogStore";
import { useStoreProductStore } from "@/store/useStoreProductStore";
import { useSiteSettingsSync } from "@/hooks/useSiteSettingsSync";

/**
 * Triggers zustand persist rehydration after mount so the server-rendered
 * HTML (default content) always matches the first client render, avoiding
 * hydration mismatches. Real localStorage data is applied first; only then
 * does Supabase site-settings sync start — otherwise a slow rehydrate can
 * overwrite freshly applied remote settings with stale localStorage data.
 */
export function StoreHydration() {
  const [persistReady, setPersistReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await Promise.all([
        useSiteStore.persist.rehydrate(),
        useMessagesStore.persist.rehydrate(),
        useBlogStore.persist.rehydrate(),
        useStoreProductStore.persist.rehydrate(),
      ]);
      if (!cancelled) setPersistReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useSiteSettingsSync({ enabled: persistReady });

  return null;
}
