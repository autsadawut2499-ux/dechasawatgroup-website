"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ContactMessage } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { safeLocalStorage } from "@/lib/storage";

interface MessagesStore {
  messages: ContactMessage[];
  addMessage: (message: Omit<ContactMessage, "id" | "createdAt" | "read">) => void;
  markAsRead: (id: string) => void;
  deleteMessage: (id: string) => void;
}

export const useMessagesStore = create<MessagesStore>()(
  persist(
    (set) => ({
      messages: [],
      addMessage: (message) =>
        set((state) => ({
          messages: [
            {
              ...message,
              id: generateId("msg"),
              createdAt: new Date().toISOString(),
              read: false,
            },
            ...state.messages,
          ],
        })),
      markAsRead: (id) =>
        set((state) => ({
          messages: state.messages.map((m) => (m.id === id ? { ...m, read: true } : m)),
        })),
      deleteMessage: (id) =>
        set((state) => ({ messages: state.messages.filter((m) => m.id !== id) })),
    }),
    {
      name: "dechasawat-contact-messages",
      storage: createJSONStorage(() => safeLocalStorage),
      skipHydration: true,
    }
  )
);
