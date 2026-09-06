import { NextRequest, NextResponse } from "next/server";
import { getEbook, listEbookFileMeta, recordEbookView } from "@/lib/ebooksApi";

// Always query Supabase fresh — admin uploads must show up immediately.
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const ebook = await getEbook(params.id);
    if (!ebook) {
      return NextResponse.json({ error: "ไม่พบ E-Book" }, { status: 404 });
    }

    // Fire-and-forget: a slow counter write shouldn't delay the detail payload.
    recordEbookView(ebook.id).catch(() => {});

    const files = await listEbookFileMeta(ebook.id);
    return NextResponse.json({ ebook, files });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load ebook";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
