import { supabase } from "./supabaseClient";
import type { PricingPlan } from "./types";

const TABLE = "pricing_plans";

interface PricingRow {
  id: string;
  name: string;
  badge: string | null;
  audience: string;
  price: string;
  currency: string;
  price_note: string | null;
  cta_label: string;
  highlighted: boolean;
  features: string[] | null;
  sort_order: number;
}

const SELECT_COLUMNS =
  "id, name, badge, audience, price, currency, price_note, cta_label, highlighted, features, sort_order";

function fromRow(row: PricingRow): PricingPlan {
  return {
    id: row.id,
    name: row.name,
    badge: row.badge ?? "",
    audience: row.audience,
    price: row.price,
    currency: row.currency,
    priceNote: row.price_note ?? "",
    ctaLabel: row.cta_label,
    highlighted: row.highlighted,
    features: row.features ?? [],
  };
}

function assertSupabase() {
  if (!supabase) {
    throw new Error("Supabase client is not configured. Check NEXT_PUBLIC_SUPABASE_URL / ANON_KEY.");
  }
  return supabase;
}

export async function fetchPricingPlans(): Promise<PricingPlan[]> {
  const client = assertSupabase();
  const { data, error } = await client
    .from(TABLE)
    .select(SELECT_COLUMNS)
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(fromRow);
}

export async function createPricingPlan(
  item: Omit<PricingPlan, "id">,
  sortOrder: number
): Promise<PricingPlan> {
  const client = assertSupabase();
  const { data, error } = await client
    .from(TABLE)
    .insert({
      name: item.name,
      badge: item.badge || null,
      audience: item.audience,
      price: item.price,
      currency: item.currency,
      price_note: item.priceNote || null,
      cta_label: item.ctaLabel,
      highlighted: item.highlighted,
      features: item.features,
      sort_order: sortOrder,
    })
    .select(SELECT_COLUMNS)
    .single();

  if (error) throw error;
  return fromRow(data);
}

export async function updatePricingPlanRemote(id: string, item: Partial<PricingPlan>): Promise<void> {
  const client = assertSupabase();
  const payload: Record<string, unknown> = {};
  if (item.name !== undefined) payload.name = item.name;
  if (item.badge !== undefined) payload.badge = item.badge || null;
  if (item.audience !== undefined) payload.audience = item.audience;
  if (item.price !== undefined) payload.price = item.price;
  if (item.currency !== undefined) payload.currency = item.currency;
  if (item.priceNote !== undefined) payload.price_note = item.priceNote || null;
  if (item.ctaLabel !== undefined) payload.cta_label = item.ctaLabel;
  if (item.highlighted !== undefined) payload.highlighted = item.highlighted;
  if (item.features !== undefined) payload.features = item.features;

  const { error } = await client.from(TABLE).update(payload).eq("id", id);
  if (error) throw error;
}

export async function deletePricingPlanRemote(id: string): Promise<void> {
  const client = assertSupabase();
  const { error } = await client.from(TABLE).delete().eq("id", id);
  if (error) throw error;
}

export async function reorderPricingPlansRemote(items: PricingPlan[]): Promise<void> {
  const client = assertSupabase();
  const results = await Promise.all(
    items.map((item, index) => client.from(TABLE).update({ sort_order: index }).eq("id", item.id))
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) throw failed.error;
}
