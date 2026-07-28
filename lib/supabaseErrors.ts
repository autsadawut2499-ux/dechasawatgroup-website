interface PostgrestLikeError {
  code?: string;
  message?: string;
}

/**
 * True when a Supabase/PostgREST error indicates the target table or a
 * required column hasn't been created yet (i.e. a SQL migration hasn't been
 * run). Covers:
 * - Postgres `42P01` (undefined_table) / `42703` (undefined_column), and
 * - PostgREST's schema-cache miss ("Could not find the table/column ... in
 *   the schema cache"), which is what the REST API actually returns most often.
 */
export function isMissingTableError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as PostgrestLikeError;
  if (err.code === "42P01" || err.code === "42703" || err.code === "PGRST205") return true;
  const message = err.message ?? "";
  return (
    /relation .* does not exist/i.test(message) ||
    /column .* does not exist/i.test(message) ||
    /schema cache/i.test(message)
  );
}

/** Alias for missing-column failures (Postgres 42703 / PostgREST schema cache). */
export function isMissingColumnError(error: unknown): boolean {
  return isMissingTableError(error);
}
