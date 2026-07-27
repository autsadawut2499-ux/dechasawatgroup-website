import { supabase } from "./supabaseClient";
import type { BlogPost } from "./types";

const TABLE = "blog_posts";
const COLUMNS = "id, title, slug, excerpt, content, cover_image_url, featured_image_url, published, created_at";

interface BlogPostRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image_url: string;
  featured_image_url: string;
  published: boolean;
  created_at: string;
}

function fromRow(row: BlogPostRow): BlogPost {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    coverImageUrl: row.cover_image_url,
    featuredImageUrl: row.featured_image_url,
    published: row.published,
    createdAt: row.created_at,
  };
}

function assertSupabase() {
  if (!supabase) {
    throw new Error("Supabase client is not configured. Check NEXT_PUBLIC_SUPABASE_URL / ANON_KEY.");
  }
  return supabase;
}

/** Admin: every post, drafts included, newest first. */
export async function fetchBlogPosts(): Promise<BlogPost[]> {
  const client = assertSupabase();
  const { data, error } = await client
    .from(TABLE)
    .select(COLUMNS)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(fromRow);
}

/** Public: only published posts, newest first. Filtered at the query level (see migration notes on RLS). */
export async function fetchPublishedBlogPosts(): Promise<BlogPost[]> {
  const client = assertSupabase();
  const { data, error } = await client
    .from(TABLE)
    .select(COLUMNS)
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(fromRow);
}

/** Public: a single published post by slug, or null if missing/unpublished. */
export async function fetchPublishedBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const client = assertSupabase();
  const { data, error } = await client
    .from(TABLE)
    .select(COLUMNS)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (error) throw error;
  return data ? fromRow(data) : null;
}

export async function createBlogPost(post: Omit<BlogPost, "id" | "createdAt">): Promise<BlogPost> {
  const client = assertSupabase();
  const { data, error } = await client
    .from(TABLE)
    .insert({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      cover_image_url: post.coverImageUrl,
      featured_image_url: post.featuredImageUrl,
      published: post.published,
    })
    .select(COLUMNS)
    .single();

  if (error) throw error;
  return fromRow(data);
}

export async function updateBlogPostRemote(id: string, post: Partial<BlogPost>): Promise<void> {
  const client = assertSupabase();
  const payload: Record<string, unknown> = {};
  if (post.title !== undefined) payload.title = post.title;
  if (post.slug !== undefined) payload.slug = post.slug;
  if (post.excerpt !== undefined) payload.excerpt = post.excerpt;
  if (post.content !== undefined) payload.content = post.content;
  if (post.coverImageUrl !== undefined) payload.cover_image_url = post.coverImageUrl;
  if (post.featuredImageUrl !== undefined) payload.featured_image_url = post.featuredImageUrl;
  if (post.published !== undefined) payload.published = post.published;

  const { error } = await client.from(TABLE).update(payload).eq("id", id);
  if (error) throw error;
}

export async function deleteBlogPostRemote(id: string): Promise<void> {
  const client = assertSupabase();
  const { error } = await client.from(TABLE).delete().eq("id", id);
  if (error) throw error;
}

/** True when a Postgres unique-violation on `slug` was the cause (e.g. two posts with the same title). */
export function isDuplicateSlugError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { code?: string; message?: string };
  return err.code === "23505" || /blog_posts_slug_key/i.test(err.message ?? "");
}
