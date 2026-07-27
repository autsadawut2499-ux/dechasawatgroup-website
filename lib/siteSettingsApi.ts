import { supabase } from "./supabaseClient";
import type { SiteSettingsData } from "./types";

const TABLE = "site_settings";
const ROW_ID = 1;

function assertSupabase() {
  if (!supabase) {
    throw new Error("Supabase client is not configured. Check NEXT_PUBLIC_SUPABASE_URL / ANON_KEY.");
  }
  return supabase;
}

export async function fetchSiteSettings(): Promise<SiteSettingsData | null> {
  const client = assertSupabase();
  const { data, error } = await client
    .from(TABLE)
    .select("content")
    .eq("id", ROW_ID)
    .maybeSingle();

  if (error) throw error;
  return (data?.content as SiteSettingsData | undefined) ?? null;
}

export async function upsertSiteSettings(content: SiteSettingsData): Promise<void> {
  const client = assertSupabase();
  const { error } = await client.from(TABLE).upsert({ id: ROW_ID, content });
  if (error) throw error;
}
