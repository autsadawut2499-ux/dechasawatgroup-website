"use client";

import { fetchSiteSettings, upsertSiteSettings } from "@/lib/siteSettingsApi";
import { extractSettings, mergeSettingsIntoContent } from "@/lib/siteSettingsMapping";
import { isMissingTableError } from "@/lib/supabaseErrors";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import { useSiteStore } from "@/store/useSiteStore";
import { useSupabaseStatusStore } from "@/store/useSupabaseStatusStore";

/**
 * Pulls the latest `site_settings` row into the Zustand site store.
 * Used on Layout Customizer mount so tab switches always show current
 * remote data (the root sync may have run once much earlier).
 */
export async function refreshSiteSettingsFromRemote(): Promise<void> {
  if (!isSupabaseConfigured) return;
  try {
    const remote = await fetchSiteSettings();
    if (remote) {
      useSiteStore.setState((state) => ({
        content: mergeSettingsIntoContent(state.content, remote),
      }));
      useSupabaseStatusStore.getState().setSettingsTableMissing(false);
    } else {
      await upsertSiteSettings(extractSettings(useSiteStore.getState().content));
    }
  } catch (err) {
    if (isMissingTableError(err)) {
      useSupabaseStatusStore.getState().setSettingsTableMissing(true);
    } else {
      console.error("[Supabase] Failed to refresh site settings:", err);
    }
  }
}
