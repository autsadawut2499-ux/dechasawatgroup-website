"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import {
  fetchPricingPlans,
  createPricingPlan,
  updatePricingPlanRemote,
  deletePricingPlanRemote,
  reorderPricingPlansRemote,
} from "@/lib/pricingApi";
import { useSiteStore } from "@/store/useSiteStore";
import { isMissingTableError } from "@/lib/supabaseErrors";
import type { PricingPlan } from "@/lib/types";

interface UsePricingPlansResult {
  items: PricingPlan[];
  loading: boolean;
  isRemote: boolean;
  error: string | null;
  /** True when Supabase is configured but the `pricing_plans` table hasn't been created yet. */
  tableMissing: boolean;
  addItem: (item: Omit<PricingPlan, "id">) => Promise<void>;
  updateItem: (id: string, item: Partial<PricingPlan>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  reorderItems: (items: PricingPlan[]) => Promise<void>;
}

/**
 * Reads/writes pricing plan cards from Supabase (table `pricing_plans`) with a
 * realtime subscription, falling back to the local Zustand/localStorage store
 * when Supabase env vars are not configured. Mirrors useServiceItems.
 */
export function usePricingPlans(): UsePricingPlansResult {
  const localItems = useSiteStore((state) => state.content.pricing.items);
  const localAdd = useSiteStore((state) => state.addPricingPlan);
  const localUpdate = useSiteStore((state) => state.updatePricingPlan);
  const localDelete = useSiteStore((state) => state.deletePricingPlan);
  const localReorder = useSiteStore((state) => state.reorderPricingPlans);

  const [remoteItems, setRemoteItems] = useState<PricingPlan[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const [tableMissing, setTableMissing] = useState(false);
  const channelId = useId();

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const data = await fetchPricingPlans();
      setRemoteItems(data);
      setError(null);
      setTableMissing(false);
    } catch (err) {
      if (isMissingTableError(err)) {
        setTableMissing(true);
        setError(null);
      } else {
        console.error("[Supabase] Failed to load pricing plans:", err);
        setError(err instanceof Error ? err.message : "โหลดข้อมูลแพ็กเกจราคาไม่สำเร็จ");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase;

    refresh();

    // Suffix the topic with a per-instance id so multiple components using
    // this hook at once (e.g. the sidebar + a page) don't fight over the
    // same already-subscribed Supabase channel object.
    const channel = client
      .channel(`public:pricing_plans:${channelId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "pricing_plans" },
        () => {
          refresh();
        }
      )
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  }, [refresh, channelId]);

  if (!isSupabaseConfigured) {
    return {
      items: localItems,
      loading: false,
      isRemote: false,
      error: null,
      tableMissing: false,
      addItem: async (item) => localAdd(item),
      updateItem: async (id, item) => localUpdate(id, item),
      deleteItem: async (id) => localDelete(id),
      reorderItems: async (items) => localReorder(items),
    };
  }

  return {
    items: remoteItems,
    loading,
    isRemote: true,
    error,
    tableMissing,
    addItem: async (item) => {
      await createPricingPlan(item, remoteItems.length);
      await refresh();
    },
    updateItem: async (id, item) => {
      setRemoteItems((prev) => prev.map((p) => (p.id === id ? { ...p, ...item } : p)));
      await updatePricingPlanRemote(id, item);
    },
    deleteItem: async (id) => {
      setRemoteItems((prev) => prev.filter((p) => p.id !== id));
      await deletePricingPlanRemote(id);
    },
    reorderItems: async (items) => {
      setRemoteItems(items);
      await reorderPricingPlansRemote(items);
    },
  };
}
