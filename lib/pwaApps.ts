import { supabase } from "@/lib/supabaseClient";
import { getServerSupabase } from "@/lib/supabaseServer";

/**
 * PWA catalog: entries live in the `pwa_apps` table, managed from
 * /admin/appstore and listed publicly on /appstore.
 */
export interface PwaApp {
  id: string;
  name: string;
  tagline: string | null;
  description: string | null;
  icon_url: string | null;
  url: string;
  category: string | null;
  price: number;
  status: string;
  is_public: boolean;
  install_count: number;
  created_at: string;
  updated_at: string;
}

export type PwaAppUpsertFields = Partial<
  Pick<
    PwaApp,
    | "name"
    | "tagline"
    | "description"
    | "icon_url"
    | "url"
    | "category"
    | "price"
    | "status"
    | "is_public"
  >
>;

/* ------------------------------ public reads ----------------------------- */

export async function listPublishedPwaApps(): Promise<PwaApp[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("pwa_apps")
    .select("*")
    .eq("status", "published")
    .eq("is_public", true)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as PwaApp[];
}

/* ------------------------------- admin CRUD ------------------------------ */

export async function listAllPwaApps(): Promise<PwaApp[]> {
  const sb = getServerSupabase();
  if (!sb) return [];

  const { data, error } = await sb
    .from("pwa_apps")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as PwaApp[];
}

export async function createPwaApp(fields: PwaAppUpsertFields): Promise<PwaApp | null> {
  const sb = getServerSupabase();
  if (!sb) throw new Error("Supabase is not configured");

  const { data, error } = await sb.from("pwa_apps").insert(fields).select().single();
  if (error) throw new Error(error.message);
  return data as PwaApp;
}

export async function updatePwaApp(id: string, fields: PwaAppUpsertFields): Promise<void> {
  const sb = getServerSupabase();
  if (!sb) throw new Error("Supabase is not configured");

  const { error } = await sb
    .from("pwa_apps")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export async function deletePwaApp(id: string): Promise<void> {
  const sb = getServerSupabase();
  if (!sb) throw new Error("Supabase is not configured");

  const { error } = await sb.from("pwa_apps").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/* -------------------------------- counters ------------------------------- */

export async function recordPwaInstall(id: string): Promise<void> {
  const sb = getServerSupabase();
  if (!sb) return;

  const { data } = await sb.from("pwa_apps").select("install_count").eq("id", id).single();
  if (!data) return;

  await sb
    .from("pwa_apps")
    .update({ install_count: (data.install_count || 0) + 1 })
    .eq("id", id);
}
