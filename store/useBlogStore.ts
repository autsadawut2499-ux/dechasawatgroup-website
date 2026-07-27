"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { BlogPost } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { safeLocalStorage } from "@/lib/storage";

interface BlogStore {
  posts: BlogPost[];
  addPost: (post: Omit<BlogPost, "id" | "createdAt">) => void;
  updatePost: (id: string, post: Partial<BlogPost>) => void;
  deletePost: (id: string) => void;
}

/** Local fallback for blog posts, used only when Supabase env vars are not configured. */
export const useBlogStore = create<BlogStore>()(
  persist(
    (set) => ({
      posts: [],
      addPost: (post) =>
        set((state) => ({
          posts: [{ ...post, id: generateId("blog"), createdAt: new Date().toISOString() }, ...state.posts],
        })),
      updatePost: (id, post) =>
        set((state) => ({
          posts: state.posts.map((p) => (p.id === id ? { ...p, ...post } : p)),
        })),
      deletePost: (id) => set((state) => ({ posts: state.posts.filter((p) => p.id !== id) })),
    }),
    {
      name: "dechasawat-blog-posts",
      storage: createJSONStorage(() => safeLocalStorage),
      skipHydration: true,
    }
  )
);
