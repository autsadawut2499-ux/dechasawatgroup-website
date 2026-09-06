import { NextResponse } from "next/server";
import { listPublishedEbooks } from "@/lib/ebooksApi";

// This list changes whenever an admin publishes/unpublishes a book — it must
// never be prerendered or cached at build time.
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export async function GET() {
  try {
    const ebooks = await listPublishedEbooks();
    return NextResponse.json({ ebooks });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load ebooks";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
