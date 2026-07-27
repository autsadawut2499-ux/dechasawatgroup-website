"use client";

import { create } from "zustand";

interface SupabaseStatusStore {
  /** True once we've detected the `site_settings` table doesn't exist yet. */
  settingsTableMissing: boolean;
  setSettingsTableMissing: (value: boolean) => void;
}

/**
 * Tiny, non-persisted store used purely to let `useSiteSettingsSync`
 * (mounted once globally in `StoreHydration`) report Supabase table status
 * to any admin page that wants to show a "please run the migration" banner
 * (e.g. the Layout Customizer).
 */
export const useSupabaseStatusStore = create<SupabaseStatusStore>((set) => ({
  settingsTableMissing: false,
  setSettingsTableMissing: (value) => set({ settingsTableMissing: value }),
}));
