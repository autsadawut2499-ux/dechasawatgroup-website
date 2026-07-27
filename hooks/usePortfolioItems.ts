"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import {
  fetchPortfolioItems,
  createPortfolioItem,
  updatePortfolioItemRemote,
  deletePortfolioItemRemote,
  reorderPortfolioItemsRemote,
} from "@/lib/portfolioApi";
import { useSiteStore } from "@/store/useSiteStore";
import { isMissingTableError } from "@/lib/supabaseErrors";
import type { PortfolioItem } from "@/lib/types";

interface UsePortfolioItemsResult {
  items: PortfolioItem[];
  loading: boolean;
  isRemote: boolean;
  error: string | null;
  /** True when Supabase is configured but the `portfolio_items` table hasn't been created yet. */
  tableMissing: boolean;
  addItem: (item: Omit<PortfolioItem, "id">) => Promise<void>;
  updateItem: (id: string, item: Partial<PortfolioItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  reorderItems: (items: PortfolioItem[]) => Promise<void>;
}

/**
 * Reads/writes portfolio cards from Supabase (table `portfolio_items`) with a
 * realtime subscription so every open tab/browser reflects admin changes
 * instantly. Falls back to the local Zustand/localStorage store when Supabase
 * env vars are not configured, so the app keeps working out of the box.
 */
export function usePortfolioItems(): UsePortfolioItemsResult {
  const localItems = useSiteStore((state) => state.content.portfolio.items);
  const localAdd = useSiteStore((state) => state.addPortfolioItem);
  const localUpdate = useSiteStore((state) => state.updatePortfolioItem);
  const localDelete = useSiteStore((state) => state.deletePortfolioItem);
  const localReorder = useSiteStore((state) => state.reorderPortfolioItems);

  const [remoteItems, setRemoteItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const [tableMissing, setTableMissing] = useState(false);
  const channelId = useId();

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const data = await fetchPortfolioItems();
      setRemoteItems(data);
      setError(null);
      setTableMissing(false);
    } catch (err) {
      if (isMissingTableError(err)) {
        setTableMissing(true);
        setError(null);
      } else {
        console.error("[Supabase] Failed to load portfolio items:", err);
        setError(err instanceof Error ? err.message : "โหลดข้อมูลผลงานไม่สำเร็จ");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase;

    refresh();

    // Each mounted instance of this hook needs its own channel — Supabase
    // reuses an existing channel object when the topic name matches, and
    // calling `.on()` on an already-subscribed channel throws. Suffixing
    // with a per-instance id (e.g. multiple components reading portfolio
    // items on the same page) keeps every subscription independent.
    const channel = client
      .channel(`public:portfolio_items:${channelId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "portfolio_items" },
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
      await createPortfolioItem(item, remoteItems.length);
      await refresh();
    },
    updateItem: async (id, item) => {
      setRemoteItems((prev) => prev.map((p) => (p.id === id ? { ...p, ...item } : p)));
      await updatePortfolioItemRemote(id, item);
    },
    deleteItem: async (id) => {
      setRemoteItems((prev) => prev.filter((p) => p.id !== id));
      await deletePortfolioItemRemote(id);
    },
    reorderItems: async (items) => {
      setRemoteItems(items);
      await reorderPortfolioItemsRemote(items);
    },
  };
}
