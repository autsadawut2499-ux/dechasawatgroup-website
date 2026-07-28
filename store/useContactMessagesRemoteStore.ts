"use client";

import { create } from "zustand";
import type { ContactMessage } from "@/lib/types";

/**
 * In-memory cache for Supabase-backed contact messages. Shared by the admin
 * sidebar (unread badge) and the Messages page so switching tabs does not
 * flash an empty inbox while a fresh hook instance re-fetches.
 */
interface ContactMessagesRemoteStore {
  messages: ContactMessage[];
  loading: boolean;
  tableMissing: boolean;
  /** How many sync consumers are currently mounted (AdminLayoutShell). */
  subscriberCount: number;
  setMessages: (messages: ContactMessage[]) => void;
  setLoading: (loading: boolean) => void;
  setTableMissing: (missing: boolean) => void;
  incrementSubscribers: () => void;
  decrementSubscribers: () => void;
}

export const useContactMessagesRemoteStore = create<ContactMessagesRemoteStore>((set) => ({
  messages: [],
  loading: true,
  tableMissing: false,
  subscriberCount: 0,
  setMessages: (messages) => set({ messages }),
  setLoading: (loading) => set({ loading }),
  setTableMissing: (tableMissing) => set({ tableMissing }),
  incrementSubscribers: () => set((s) => ({ subscriberCount: s.subscriberCount + 1 })),
  decrementSubscribers: () => set((s) => ({ subscriberCount: Math.max(0, s.subscriberCount - 1) })),
}));
