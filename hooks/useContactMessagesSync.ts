"use client";

import { useEffect } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import { fetchContactMessages } from "@/lib/messagesApi";
import { isMissingTableError } from "@/lib/supabaseErrors";
import { useContactMessagesRemoteStore } from "@/store/useContactMessagesRemoteStore";
import type { RealtimeChannel, SupabaseClient } from "@supabase/supabase-js";

let sharedChannel: RealtimeChannel | null = null;
let sharedClient: SupabaseClient | null = null;

async function pullContactMessages() {
  try {
    const data = await fetchContactMessages();
    useContactMessagesRemoteStore.getState().setMessages(data);
    useContactMessagesRemoteStore.getState().setTableMissing(false);
  } catch (err) {
    if (isMissingTableError(err)) {
      useContactMessagesRemoteStore.getState().setTableMissing(true);
    } else {
      console.error("[Supabase] Failed to load contact messages:", err);
    }
  } finally {
    useContactMessagesRemoteStore.getState().setLoading(false);
  }
}

/** Imperative refresh used when entering the Messages tab. */
export async function refreshContactMessages() {
  if (!isSupabaseConfigured) return;
  useContactMessagesRemoteStore.getState().setLoading(true);
  await pullContactMessages();
}

/**
 * Single owner of the Supabase contact_messages fetch + realtime channel.
 * Mount once from AdminLayoutShell so every admin tab shares the same cache.
 */
export function useContactMessagesSync() {
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      useContactMessagesRemoteStore.getState().setLoading(false);
      return;
    }

    const client = supabase;
    sharedClient = client;
    useContactMessagesRemoteStore.getState().incrementSubscribers();

    // Fresh pull whenever the admin shell mounts (covers login → admin and
    // full remounts). Tab switches keep the shell mounted, so the shared
    // cache stays warm; Messages page also calls refreshContactMessages().
    useContactMessagesRemoteStore.getState().setLoading(true);
    void pullContactMessages();

    if (!sharedChannel) {
      sharedChannel = client
        .channel("public:contact_messages:admin-shell")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "contact_messages" },
          () => {
            void pullContactMessages();
          }
        )
        .subscribe();
    }

    return () => {
      useContactMessagesRemoteStore.getState().decrementSubscribers();
      if (useContactMessagesRemoteStore.getState().subscriberCount === 0 && sharedChannel && sharedClient) {
        sharedClient.removeChannel(sharedChannel);
        sharedChannel = null;
        sharedClient = null;
      }
    };
  }, []);
}
