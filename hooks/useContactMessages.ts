"use client";

import { useEffect } from "react";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import {
  createContactMessage,
  markContactMessageRead,
  deleteContactMessageRemote,
} from "@/lib/messagesApi";
import { isMissingTableError } from "@/lib/supabaseErrors";
import { useMessagesStore } from "@/store/useMessagesStore";
import { useContactMessagesRemoteStore } from "@/store/useContactMessagesRemoteStore";
import { refreshContactMessages } from "@/hooks/useContactMessagesSync";
import type { ContactMessage } from "@/lib/types";

interface UseContactMessagesResult {
  messages: ContactMessage[];
  loading: boolean;
  isRemote: boolean;
  /** True when Supabase is configured but the `contact_messages` table hasn't been created yet. */
  tableMissing: boolean;
  addMessage: (message: { name: string; phone: string; serviceType: string; message: string }) => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
  /** Force a fresh pull from Supabase (used when entering the Messages tab). */
  refresh: () => Promise<void>;
}

/**
 * Reads/writes contact form submissions. When Supabase is configured, data
 * comes from the shared remote store (kept fresh by `useContactMessagesSync`
 * in AdminLayoutShell). Otherwise falls back to the local Zustand/localStorage
 * store.
 */
export function useContactMessages(options?: { refreshOnMount?: boolean }): UseContactMessagesResult {
  const refreshOnMount = options?.refreshOnMount ?? false;

  const localMessages = useMessagesStore((state) => state.messages);
  const localAdd = useMessagesStore((state) => state.addMessage);
  const localMarkRead = useMessagesStore((state) => state.markAsRead);
  const localDelete = useMessagesStore((state) => state.deleteMessage);

  const remoteMessages = useContactMessagesRemoteStore((state) => state.messages);
  const loading = useContactMessagesRemoteStore((state) => state.loading);
  const tableMissing = useContactMessagesRemoteStore((state) => state.tableMissing);
  const setMessages = useContactMessagesRemoteStore((state) => state.setMessages);
  const setTableMissing = useContactMessagesRemoteStore((state) => state.setTableMissing);

  useEffect(() => {
    if (!refreshOnMount || !isSupabaseConfigured) return;
    void refreshContactMessages();
  }, [refreshOnMount]);

  if (!isSupabaseConfigured) {
    return {
      messages: localMessages,
      loading: false,
      isRemote: false,
      tableMissing: false,
      addMessage: async (message) => localAdd(message),
      markAsRead: async (id) => localMarkRead(id),
      deleteMessage: async (id) => localDelete(id),
      refresh: async () => undefined,
    };
  }

  return {
    messages: remoteMessages,
    loading,
    isRemote: true,
    tableMissing,
    refresh: refreshContactMessages,
    addMessage: async (message) => {
      try {
        await createContactMessage(message);
        await refreshContactMessages();
      } catch (err) {
        // Don't lose the visitor's message if the table isn't set up yet —
        // keep it in localStorage until Supabase is ready.
        if (isMissingTableError(err)) {
          setTableMissing(true);
          localAdd(message);
          return;
        }
        throw err;
      }
    },
    markAsRead: async (id) => {
      setMessages(remoteMessages.map((m) => (m.id === id ? { ...m, read: true } : m)));
      await markContactMessageRead(id);
    },
    deleteMessage: async (id) => {
      setMessages(remoteMessages.filter((m) => m.id !== id));
      await deleteContactMessageRemote(id);
    },
  };
}
