"use client";

import { useEffect, useId, useRef } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import { fetchSiteSettings, upsertSiteSettings } from "@/lib/siteSettingsApi";
import { extractSettings, mergeSettingsIntoContent } from "@/lib/siteSettingsMapping";
import { isMissingTableError } from "@/lib/supabaseErrors";
import { useSiteStore } from "@/store/useSiteStore";
import { useSupabaseStatusStore } from "@/store/useSupabaseStatusStore";
import type { SiteSettingsData } from "@/lib/types";

/**
 * Keeps navbar/hero/section-settings/contact/footer in sync with the
 * Supabase `site_settings` table (a single-row JSONB document):
 * - On mount, pulls the remote row and overlays it onto the local store
 *   (or seeds the row from local/default content if none exists yet).
 * - Subscribes to realtime changes so every open tab/browser stays in sync.
 * - Pushes local edits (from the Layout Customizer, etc.) back to Supabase.
 * No-ops entirely if Supabase env vars are not configured — the app then
 * keeps behaving exactly as before (localStorage only).
 *
 * `enabled` should stay false until Zustand persist rehydration finishes
 * (see StoreHydration), so remote data is never overwritten by a late
 * localStorage apply.
 */
export function useSiteSettingsSync({ enabled = true }: { enabled?: boolean } = {}) {
  const isApplyingRemote = useRef(false);
  const initialized = useRef(false);
  // Once we know the table is missing, stop attempting further reads/writes
  // for this mount — otherwise every single keystroke in the Layout
  // Customizer would fire a failing upsert + console.error.
  const tableMissing = useRef(false);
  const channelId = useId();

  useEffect(() => {
    if (!enabled || !isSupabaseConfigured || !supabase) return;
    const client = supabase;
    let active = true;
    initialized.current = false;

    (async () => {
      try {
        const remote = await fetchSiteSettings();
        if (!active) return;
        if (remote) {
          isApplyingRemote.current = true;
          useSiteStore.setState((state) => ({
            content: mergeSettingsIntoContent(state.content, remote),
          }));
          isApplyingRemote.current = false;
          useSupabaseStatusStore.getState().setSettingsTableMissing(false);
        } else {
          await upsertSiteSettings(extractSettings(useSiteStore.getState().content));
        }
      } catch (err) {
        if (isMissingTableError(err)) {
          tableMissing.current = true;
          useSupabaseStatusStore.getState().setSettingsTableMissing(true);
        } else {
          console.error("[Supabase] Failed to load site settings:", err);
        }
      } finally {
        if (active) initialized.current = true;
      }
    })();

    // Per-instance topic suffix guards against React StrictMode's double
    // effect invocation (and any future duplicate mounts) reusing an
    // already-subscribed channel object, which throws when `.on()` is
    // called on it again.
    const channel = client
      .channel(`public:site_settings:${channelId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "site_settings" },
        (payload) => {
          const row = payload.new as { content?: SiteSettingsData } | null;
          if (!row?.content) return;
          isApplyingRemote.current = true;
          useSiteStore.setState((state) => ({
            content: mergeSettingsIntoContent(state.content, row.content as SiteSettingsData),
          }));
          isApplyingRemote.current = false;
        }
      )
      .subscribe();

    const unsubscribe = useSiteStore.subscribe((state, prevState) => {
      if (isApplyingRemote.current || !initialized.current || tableMissing.current) return;
      if (state.content === prevState.content) return;
      upsertSiteSettings(extractSettings(state.content)).catch((err) => {
        if (isMissingTableError(err)) {
          tableMissing.current = true;
          useSupabaseStatusStore.getState().setSettingsTableMissing(true);
        } else {
          console.error("[Supabase] Failed to save site settings:", err);
        }
      });
    });

    return () => {
      active = false;
      client.removeChannel(channel);
      unsubscribe();
    };
  }, [channelId, enabled]);
}
