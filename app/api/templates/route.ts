import { NextRequest, NextResponse } from "next/server";
import { listPublishedTemplates } from "@/lib/templatesApi";

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get("category") ?? undefined;

  try {
    const templates = await listPublishedTemplates(category);
    return NextResponse.json({ templates });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load templates";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
