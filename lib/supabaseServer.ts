import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server Supabase client for API routes / webhooks.
 * Prefers the service role key when available (bypasses RLS for trusted server writes).
 */
export function getServerSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const key = serviceKey || anonKey;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    // Same as the public client: never let Next.js cache Supabase reads.
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}
