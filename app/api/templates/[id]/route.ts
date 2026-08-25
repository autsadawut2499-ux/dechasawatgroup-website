import { NextRequest, NextResponse } from "next/server";
import { getTemplate } from "@/lib/templatesApi";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;

  try {
    const template = await getTemplate(id);
    if (!template) {
      return NextResponse.json({ error: "Template not found" }, { status: 404 });
    }
    return NextResponse.json({ template });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load template";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
