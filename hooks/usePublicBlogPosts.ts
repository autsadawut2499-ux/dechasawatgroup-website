"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import { fetchPublishedBlogPosts } from "@/lib/blogApi";
import { useBlogStore } from "@/store/useBlogStore";
import { isMissingTableError } from "@/lib/supabaseErrors";
import type { BlogPost } from "@/lib/types";

interface UsePublishedBlogPostsResult {
  posts: BlogPost[];
  loading: boolean;
  tableMissing: boolean;
}

/**
 * Public-facing hook: only published posts, newest first, with a realtime
 * subscription (so the /blog list updates instantly when the admin
 * publishes/edits something). Falls back to the local store when Supabase
 * isn't configured.
 */
export function usePublishedBlogPosts(): UsePublishedBlogPostsResult {
  const localPosts = useBlogStore((state) => state.posts.filter((p) => p.published));
  const [remotePosts, setRemotePosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [tableMissing, setTableMissing] = useState(false);
  const channelId = useId();

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const data = await fetchPublishedBlogPosts();
      setRemotePosts(data);
      setTableMissing(false);
    } catch (err) {
      if (isMissingTableError(err)) {
        setTableMissing(true);
      } else {
        console.error("[Supabase] Failed to load blog posts:", err);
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
      .channel(`public:blog_posts:list:${channelId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "blog_posts" }, () => {
        refresh();
      })
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  }, [refresh, channelId]);

  if (!isSupabaseConfigured) {
    return { posts: localPosts, loading: false, tableMissing: false };
  }

  return { posts: remotePosts, loading, tableMissing };
}

interface UseBlogPostBySlugResult {
  post: BlogPost | null;
  loading: boolean;
  tableMissing: boolean;
}

function slugsMatch(a: string, b: string) {
  try {
    return a.normalize("NFC") === b.normalize("NFC");
  } catch {
    return a === b;
  }
}

/** Public-facing hook for the /blog/[slug] detail page: a single published post. */
export function useBlogPostBySlug(slug: string): UseBlogPostBySlugResult {
  const localPost = useBlogStore(
    (state) => state.posts.find((p) => slugsMatch(p.slug, slug) && p.published) ?? null
  );
  const { posts, loading, tableMissing } = usePublishedBlogPosts();

  if (!isSupabaseConfigured) {
    return { post: localPost, loading: false, tableMissing: false };
  }

  return { post: posts.find((p) => slugsMatch(p.slug, slug)) ?? null, loading, tableMissing };
}
