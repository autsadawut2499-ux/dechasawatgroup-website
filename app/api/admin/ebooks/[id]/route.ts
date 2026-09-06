import { NextRequest, NextResponse } from "next/server";
import { deleteEbook, updateEbook } from "@/lib/ebooksApi";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();

    const fields: Record<string, unknown> = {};
    if (body.title !== undefined) fields.title = body.title;
    if (body.tagline !== undefined) fields.tagline = body.tagline;
    if (body.description !== undefined) fields.description = body.description;
    if (body.author !== undefined) fields.author = body.author;
    if (body.hashtags !== undefined) {
      fields.hashtags = Array.isArray(body.hashtags)
        ? body.hashtags.map((t: string) => String(t).trim()).filter(Boolean)
        : String(body.hashtags).split(",").map((t) => t.trim()).filter(Boolean);
    }
    if (body.price !== undefined) fields.price = Number(body.price || 0);
    if (body.status !== undefined) fields.status = body.status;
    if (body.is_public !== undefined) fields.is_public = Boolean(body.is_public);
    if (body.purchase_scope !== undefined) {
      fields.purchase_scope = body.purchase_scope === "per_locale" ? "per_locale" : "all";
    }
    if (body.cover_url !== undefined) fields.cover_url = body.cover_url;
    if (body.sample_url !== undefined) fields.sample_url = body.sample_url;

    await updateEbook(params.id, fields);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update ebook";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await deleteEbook(params.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete ebook";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
