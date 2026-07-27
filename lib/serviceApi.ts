import { supabase } from "./supabaseClient";
import type { IconKey, ServiceItem } from "./types";

const TABLE = "service_items";

interface ServiceRow {
  id: string;
  icon: string;
  image_url: string | null;
  title: string;
  description: string;
  sort_order: number;
}

function fromRow(row: ServiceRow): ServiceItem {
  return {
    id: row.id,
    icon: row.icon as IconKey,
    imageUrl: row.image_url ?? "",
    title: row.title,
    description: row.description,
  };
}

function assertSupabase() {
  if (!supabase) {
    throw new Error("Supabase client is not configured. Check NEXT_PUBLIC_SUPABASE_URL / ANON_KEY.");
  }
  return supabase;
}

export async function fetchServiceItems(): Promise<ServiceItem[]> {
  const client = assertSupabase();
  const { data, error } = await client
    .from(TABLE)
    .select("id, icon, image_url, title, description, sort_order")
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(fromRow);
}

export async function createServiceItem(
  item: Omit<ServiceItem, "id">,
  sortOrder: number
): Promise<ServiceItem> {
  const client = assertSupabase();
  const { data, error } = await client
    .from(TABLE)
    .insert({
      icon: item.icon,
      image_url: item.imageUrl || null,
      title: item.title,
      description: item.description,
      sort_order: sortOrder,
    })
    .select("id, icon, image_url, title, description, sort_order")
    .single();

  if (error) throw error;
  return fromRow(data);
}

export async function updateServiceItemRemote(id: string, item: Partial<ServiceItem>): Promise<void> {
  const client = assertSupabase();
  const payload: Record<string, unknown> = {};
  if (item.icon !== undefined) payload.icon = item.icon;
  if (item.imageUrl !== undefined) payload.image_url = item.imageUrl || null;
  if (item.title !== undefined) payload.title = item.title;
  if (item.description !== undefined) payload.description = item.description;

  const { error } = await client.from(TABLE).update(payload).eq("id", id);
  if (error) throw error;
}

export async function deleteServiceItemRemote(id: string): Promise<void> {
  const client = assertSupabase();
  const { error } = await client.from(TABLE).delete().eq("id", id);
  if (error) throw error;
}

export async function reorderServiceItemsRemote(items: ServiceItem[]): Promise<void> {
  const client = assertSupabase();
  const results = await Promise.all(
    items.map((item, index) => client.from(TABLE).update({ sort_order: index }).eq("id", item.id))
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) throw failed.error;
}
