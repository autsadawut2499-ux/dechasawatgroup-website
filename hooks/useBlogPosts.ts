"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import {
  fetchBlogPosts,
  createBlogPost,
  updateBlogPostRemote,
  deleteBlogPostRemote,
  isDuplicateSlugError,
} from "@/lib/blogApi";
import { useBlogStore } from "@/store/useBlogStore";
import { isMissingTableError } from "@/lib/supabaseErrors";
import type { BlogPost } from "@/lib/types";

function toBlogMutationError(error: unknown): Error {
  if (isMissingTableError(error)) {
    return new Error("ยังไม่พบตาราง blog_posts ใน Supabase — กรุณารันไฟล์ migration ก่อน");
  }
  if (isDuplicateSlugError(error)) {
    return new Error("Slug นี้ถูกใช้กับบทความอื่นแล้ว กรุณาเปลี่ยนเป็นค่าอื่น");
  }
  if (error instanceof Error) return error;
  if (error && typeof error === "object" && "message" in error) {
    const message = String((error as { message?: unknown }).message ?? "");
    if (message) return new Error(message);
  }
  return new Error("บันทึกบทความไม่สำเร็จ กรุณาลองอีกครั้ง");
}

interface UseBlogPostsResult {
  posts: BlogPost[];
  loading: boolean;
  isRemote: boolean;
  error: string | null;
  /** True when Supabase is configured but the `blog_posts` table hasn't been created yet. */
  tableMissing: boolean;
  addPost: (post: Omit<BlogPost, "id" | "createdAt">) => Promise<void>;
  updatePost: (id: string, post: Partial<BlogPost>) => Promise<void>;
  deletePost: (id: string) => Promise<void>;
}

/**
 * Admin-facing hook: reads/writes EVERY blog post (drafts included) from
 * Supabase (table `blog_posts`) with a realtime subscription so every open
 * admin tab reflects changes instantly. Falls back to the local
 * Zustand/localStorage store when Supabase env vars are not configured.
 */
export function useBlogPosts(): UseBlogPostsResult {
  const localPosts = useBlogStore((state) => state.posts);
  const localAdd = useBlogStore((state) => state.addPost);
  const localUpdate = useBlogStore((state) => state.updatePost);
  const localDelete = useBlogStore((state) => state.deletePost);

  const [remotePosts, setRemotePosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const [tableMissing, setTableMissing] = useState(false);
  const channelId = useId();

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const data = await fetchBlogPosts();
      setRemotePosts(data);
      setError(null);
      setTableMissing(false);
    } catch (err) {
      if (isMissingTableError(err)) {
        setTableMissing(true);
        setError(null);
      } else {
        console.error("[Supabase] Failed to load blog posts:", err);
        setError(err instanceof Error ? err.message : "โหลดข้อมูลบทความไม่สำเร็จ");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase;

    refresh();

    // Each mounted instance needs its own channel — see usePortfolioItems for
    // the full explanation of why the per-instance suffix is required.
    const channel = client
      .channel(`public:blog_posts:${channelId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "blog_posts" },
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
      posts: localPosts,
      loading: false,
      isRemote: false,
      error: null,
      tableMissing: false,
      addPost: async (post) => localAdd(post),
      updatePost: async (id, post) => localUpdate(id, post),
      deletePost: async (id) => localDelete(id),
    };
  }

  return {
    posts: remotePosts,
    loading,
    isRemote: true,
    error,
    tableMissing,
    addPost: async (post) => {
      try {
        await createBlogPost(post);
        await refresh();
      } catch (error) {
        throw toBlogMutationError(error);
      }
    },
    updatePost: async (id, post) => {
      const previous = remotePosts;
      setRemotePosts((prev) => prev.map((p) => (p.id === id ? { ...p, ...post } : p)));
      try {
        await updateBlogPostRemote(id, post);
        await refresh();
      } catch (error) {
        setRemotePosts(previous);
        throw toBlogMutationError(error);
      }
    },
    deletePost: async (id) => {
      const previous = remotePosts;
      setRemotePosts((prev) => prev.filter((p) => p.id !== id));
      try {
        await deleteBlogPostRemote(id);
      } catch (error) {
        setRemotePosts(previous);
        throw toBlogMutationError(error);
      }
    },
  };
}
