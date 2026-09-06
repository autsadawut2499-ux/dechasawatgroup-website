import { NextResponse } from "next/server";
import { listPublishedEbooks } from "@/lib/ebooksApi";

export async function GET() {
  try {
    const ebooks = await listPublishedEbooks();
    return NextResponse.json({ ebooks });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load ebooks";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
