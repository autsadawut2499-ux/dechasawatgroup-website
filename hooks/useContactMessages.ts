"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import {
  fetchContactMessages,
  createContactMessage,
  markContactMessageRead,
  deleteContactMessageRemote,
} from "@/lib/messagesApi";
import { useMessagesStore } from "@/store/useMessagesStore";
import { isMissingTableError } from "@/lib/supabaseErrors";
import type { ContactMessage } from "@/lib/types";

interface UseContactMessagesResult {
  messages: ContactMessage[];
  loading: boolean;
  isRemote: boolean;
  /** True when Supabase is configured but the `contact_messages` table hasn't been created yet. */
  tableMissing: boolean;
  addMessage: (message: { name: string; email: string; message: string }) => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
}

/**
 * Reads/writes contact form submissions from Supabase (table
 * `contact_messages`) with a realtime subscription, falling back to the
 * local Zustand/localStorage store when Supabase env vars are not configured.
 */
export function useContactMessages(): UseContactMessagesResult {
  const localMessages = useMessagesStore((state) => state.messages);
  const localAdd = useMessagesStore((state) => state.addMessage);
  const localMarkRead = useMessagesStore((state) => state.markAsRead);
  const localDelete = useMessagesStore((state) => state.deleteMessage);

  const [remoteMessages, setRemoteMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [tableMissing, setTableMissing] = useState(false);
  const channelId = useId();

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const data = await fetchContactMessages();
      setRemoteMessages(data);
      setTableMissing(false);
    } catch (err) {
      if (isMissingTableError(err)) {
        setTableMissing(true);
      } else {
        console.error("[Supabase] Failed to load contact messages:", err);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase;

    refresh();

    // This hook is used by multiple components at once on the same page
    // (e.g. AdminSidebar's unread badge + the Messages page itself), so each
    // instance needs its own channel topic — Supabase reuses an existing
    // channel object for a matching topic name, and calling `.on()` on one
    // that's already subscribed throws "cannot add postgres_changes
    // callbacks ... after subscribe()".
    const channel = client
      .channel(`public:contact_messages:${channelId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "contact_messages" },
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
      messages: localMessages,
      loading: false,
      isRemote: false,
      tableMissing: false,
      addMessage: async (message) => localAdd(message),
      markAsRead: async (id) => localMarkRead(id),
      deleteMessage: async (id) => localDelete(id),
    };
  }

  return {
    messages: remoteMessages,
    loading,
    isRemote: true,
    tableMissing,
    addMessage: async (message) => {
      try {
        await createContactMessage(message);
        await refresh();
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
      setRemoteMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)));
      await markContactMessageRead(id);
    },
    deleteMessage: async (id) => {
      setRemoteMessages((prev) => prev.filter((m) => m.id !== id));
      await deleteContactMessageRemote(id);
    },
  };
}
