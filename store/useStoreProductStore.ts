"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { StoreProduct, StoreProductInput } from "@/lib/storeTypes";
import { generateId } from "@/lib/utils";
import { safeLocalStorage } from "@/lib/storage";

interface StoreProductStore {
  products: StoreProduct[];
  addProduct: (product: StoreProductInput) => void;
  updateProduct: (id: string, product: Partial<StoreProductInput>) => void;
  deleteProduct: (id: string) => void;
}

/** Local fallback when Supabase env vars are not configured. Starts empty (no mock catalog). */
export const useStoreProductStore = create<StoreProductStore>()(
  persist(
    (set) => ({
      products: [],
      addProduct: (product) =>
        set((state) => {
          const now = new Date().toISOString();
          return {
            products: [
              { ...product, id: generateId("store"), createdAt: now, updatedAt: now },
              ...state.products,
            ],
          };
        }),
      updateProduct: (id, product) =>
        set((state) => ({
          products: state.products.map((item) =>
            item.id === id ? { ...item, ...product, updatedAt: new Date().toISOString() } : item
          ),
        })),
      deleteProduct: (id) => set((state) => ({ products: state.products.filter((item) => item.id !== id) })),
    }),
    {
      // Bump key so any previously persisted mock/seed products are discarded.
      name: "dechasawat-store-products-v2",
      storage: createJSONStorage(() => safeLocalStorage),
      skipHydration: true,
    }
  )
);
