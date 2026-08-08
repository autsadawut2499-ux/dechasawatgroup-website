"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import {
  createStoreProduct,
  deleteStoreProductRemote,
  fetchPublishedStoreProducts,
  fetchStoreProducts,
  isDuplicateStoreSlugError,
  updateStoreProductRemote,
} from "@/lib/storeApi";
import { isMissingTableError } from "@/lib/supabaseErrors";
import { useStoreProductStore } from "@/store/useStoreProductStore";
import { STORE_SEED_PRODUCTS } from "@/lib/storeSeedData";
import type { StoreProduct, StoreProductInput } from "@/lib/storeTypes";

function toStoreMutationError(error: unknown): Error {
  if (isMissingTableError(error)) {
    return new Error("ยังไม่พบตาราง store_products ใน Supabase — กรุณารันไฟล์ migration ก่อน");
  }
  if (isDuplicateStoreSlugError(error)) {
    return new Error("Slug นี้ถูกใช้กับสินค้าอื่นแล้ว กรุณาเปลี่ยนเป็นค่าอื่น");
  }
  if (error instanceof Error) return error;
  if (error && typeof error === "object" && "message" in error) {
    const message = String((error as { message?: unknown }).message ?? "");
    if (message) return new Error(message);
  }
  return new Error("บันทึกสินค้าไม่สำเร็จ กรุณาลองอีกครั้ง");
}

interface UseStoreProductsAdminResult {
  products: StoreProduct[];
  loading: boolean;
  isRemote: boolean;
  error: string | null;
  tableMissing: boolean;
  addProduct: (product: StoreProductInput) => Promise<void>;
  updateProduct: (id: string, product: Partial<StoreProductInput>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
}

export function useStoreProductsAdmin(): UseStoreProductsAdminResult {
  const localProducts = useStoreProductStore((state) => state.products);
  const localAdd = useStoreProductStore((state) => state.addProduct);
  const localUpdate = useStoreProductStore((state) => state.updateProduct);
  const localDelete = useStoreProductStore((state) => state.deleteProduct);

  const [remoteProducts, setRemoteProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const [tableMissing, setTableMissing] = useState(false);
  const channelId = useId();

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const data = await fetchStoreProducts();
      setRemoteProducts(data);
      setError(null);
      setTableMissing(false);
    } catch (err) {
      if (isMissingTableError(err)) {
        setTableMissing(true);
        setError(null);
      } else {
        console.error("[Supabase] Failed to load store products:", err);
        setError(err instanceof Error ? err.message : "โหลดสินค้าไม่สำเร็จ");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase;
    refresh();
    const channel = client
      .channel(`public:store_products:admin:${channelId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "store_products" }, () => {
        refresh();
      })
      .subscribe();
    return () => {
      client.removeChannel(channel);
    };
  }, [refresh, channelId]);

  if (!isSupabaseConfigured) {
    return {
      products: localProducts,
      loading: false,
      isRemote: false,
      error: null,
      tableMissing: false,
      addProduct: async (product) => localAdd(product),
      updateProduct: async (id, product) => localUpdate(id, product),
      deleteProduct: async (id) => localDelete(id),
    };
  }

  return {
    products: remoteProducts,
    loading,
    isRemote: true,
    error,
    tableMissing,
    addProduct: async (product) => {
      try {
        await createStoreProduct(product);
        await refresh();
      } catch (err) {
        throw toStoreMutationError(err);
      }
    },
    updateProduct: async (id, product) => {
      const previous = remoteProducts;
      setRemoteProducts((prev) => prev.map((item) => (item.id === id ? { ...item, ...product } : item)));
      try {
        await updateStoreProductRemote(id, product);
        await refresh();
      } catch (err) {
        setRemoteProducts(previous);
        throw toStoreMutationError(err);
      }
    },
    deleteProduct: async (id) => {
      const previous = remoteProducts;
      setRemoteProducts((prev) => prev.filter((item) => item.id !== id));
      try {
        await deleteStoreProductRemote(id);
      } catch (err) {
        setRemoteProducts(previous);
        throw toStoreMutationError(err);
      }
    },
  };
}

interface UsePublishedStoreProductsResult {
  products: StoreProduct[];
  loading: boolean;
}

export function usePublishedStoreProducts(): UsePublishedStoreProductsResult {
  const localProducts = useStoreProductStore((state) => state.products.filter((p) => p.published));
  const [remoteProducts, setRemoteProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const channelId = useId();

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const data = await fetchPublishedStoreProducts();
      setRemoteProducts(data);
    } catch (err) {
      if (!isMissingTableError(err)) {
        console.error("[Supabase] Failed to load published store products:", err);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase;
    refresh();
    const channel = client
      .channel(`public:store_products:list:${channelId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "store_products" }, () => {
        refresh();
      })
      .subscribe();
    return () => {
      client.removeChannel(channel);
    };
  }, [refresh, channelId]);

  if (!isSupabaseConfigured) {
    return {
      products: localProducts.length ? localProducts : STORE_SEED_PRODUCTS,
      loading: false,
    };
  }

  // Preview mock catalog when the live table is empty / missing.
  const products =
    !loading && remoteProducts.length === 0 ? STORE_SEED_PRODUCTS : remoteProducts;

  return { products, loading };
}
