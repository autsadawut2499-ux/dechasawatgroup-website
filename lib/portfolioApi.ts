import { supabase } from "./supabaseClient";
import type { PortfolioItem } from "./types";

const TABLE = "portfolio_items";

interface PortfolioRow {
  id: string;
  title: string;
  category: string;
  description: string;
  image_url: string;
  link: string | null;
  sort_order: number;
}

function fromRow(row: PortfolioRow): PortfolioItem {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    description: row.description,
    imageUrl: row.image_url,
    link: row.link ?? "",
  };
}

function assertSupabase() {
  if (!supabase) {
    throw new Error("Supabase client is not configured. Check NEXT_PUBLIC_SUPABASE_URL / ANON_KEY.");
  }
  return supabase;
}

export async function fetchPortfolioItems(): Promise<PortfolioItem[]> {
  const client = assertSupabase();
  const { data, error } = await client
    .from(TABLE)
    .select("id, title, category, description, image_url, link, sort_order")
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(fromRow);
}

export async function createPortfolioItem(
  item: Omit<PortfolioItem, "id">,
  sortOrder: number
): Promise<PortfolioItem> {
  const client = assertSupabase();
  const { data, error } = await client
    .from(TABLE)
    .insert({
      title: item.title,
      category: item.category,
      description: item.description,
      image_url: item.imageUrl,
      link: item.link,
      sort_order: sortOrder,
    })
    .select("id, title, category, description, image_url, link, sort_order")
    .single();

  if (error) throw error;
  return fromRow(data);
}

export async function updatePortfolioItemRemote(
  id: string,
  item: Partial<PortfolioItem>
): Promise<void> {
  const client = assertSupabase();
  const payload: Record<string, unknown> = {};
  if (item.title !== undefined) payload.title = item.title;
  if (item.category !== undefined) payload.category = item.category;
  if (item.description !== undefined) payload.description = item.description;
  if (item.imageUrl !== undefined) payload.image_url = item.imageUrl;
  if (item.link !== undefined) payload.link = item.link;

  const { error } = await client.from(TABLE).update(payload).eq("id", id);
  if (error) throw error;
}

export async function deletePortfolioItemRemote(id: string): Promise<void> {
  const client = assertSupabase();
  const { error } = await client.from(TABLE).delete().eq("id", id);
  if (error) throw error;
}

export async function reorderPortfolioItemsRemote(items: PortfolioItem[]): Promise<void> {
  const client = assertSupabase();
  const results = await Promise.all(
    items.map((item, index) => client.from(TABLE).update({ sort_order: index }).eq("id", item.id))
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) throw failed.error;
}
