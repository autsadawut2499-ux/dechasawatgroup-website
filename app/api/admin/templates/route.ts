import { NextResponse } from "next/server";
import { listAllTemplates } from "@/lib/templatesApi";

export async function GET() {
  try {
    const templates = await listAllTemplates();
    return NextResponse.json({ templates });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load templates";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
