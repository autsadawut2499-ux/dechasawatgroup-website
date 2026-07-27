"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import {
  fetchServiceItems,
  createServiceItem,
  updateServiceItemRemote,
  deleteServiceItemRemote,
  reorderServiceItemsRemote,
} from "@/lib/serviceApi";
import { useSiteStore } from "@/store/useSiteStore";
import { isMissingTableError } from "@/lib/supabaseErrors";
import type { ServiceItem } from "@/lib/types";

interface UseServiceItemsResult {
  items: ServiceItem[];
  loading: boolean;
  isRemote: boolean;
  error: string | null;
  /** True when Supabase is configured but the `service_items` table hasn't been created yet. */
  tableMissing: boolean;
  addItem: (item: Omit<ServiceItem, "id">) => Promise<void>;
  updateItem: (id: string, item: Partial<ServiceItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  reorderItems: (items: ServiceItem[]) => Promise<void>;
}

/**
 * Reads/writes service cards from Supabase (table `service_items`) with a
 * realtime subscription, falling back to the local Zustand/localStorage
 * store when Supabase env vars are not configured. Mirrors usePortfolioItems.
 */
export function useServiceItems(): UseServiceItemsResult {
  const localItems = useSiteStore((state) => state.content.services.items);
  const localAdd = useSiteStore((state) => state.addServiceItem);
  const localUpdate = useSiteStore((state) => state.updateServiceItem);
  const localDelete = useSiteStore((state) => state.deleteServiceItem);
  const localReorder = useSiteStore((state) => state.reorderServiceItems);

  const [remoteItems, setRemoteItems] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const [tableMissing, setTableMissing] = useState(false);
  const channelId = useId();

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const data = await fetchServiceItems();
      setRemoteItems(data);
      setError(null);
      setTableMissing(false);
    } catch (err) {
      if (isMissingTableError(err)) {
        setTableMissing(true);
        setError(null);
      } else {
        console.error("[Supabase] Failed to load service items:", err);
        setError(err instanceof Error ? err.message : "โหลดข้อมูลบริการไม่สำเร็จ");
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
      .channel(`public:service_items:${channelId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "service_items" },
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
      await createServiceItem(item, remoteItems.length);
      await refresh();
    },
    updateItem: async (id, item) => {
      setRemoteItems((prev) => prev.map((p) => (p.id === id ? { ...p, ...item } : p)));
      await updateServiceItemRemote(id, item);
    },
    deleteItem: async (id) => {
      setRemoteItems((prev) => prev.filter((p) => p.id !== id));
      await deleteServiceItemRemote(id);
    },
    reorderItems: async (items) => {
      setRemoteItems(items);
      await reorderServiceItemsRemote(items);
    },
  };
}
