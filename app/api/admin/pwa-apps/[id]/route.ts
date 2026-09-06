import { NextRequest, NextResponse } from "next/server";
import { deletePwaApp, updatePwaApp, type PwaAppUpsertFields } from "@/lib/pwaApps";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const fields: PwaAppUpsertFields = {};

    if (body.name !== undefined) fields.name = body.name;
    if (body.tagline !== undefined) fields.tagline = body.tagline;
    if (body.description !== undefined) fields.description = body.description;
    if (body.icon_url !== undefined) fields.icon_url = body.icon_url;
    if (body.url !== undefined) fields.url = body.url;
    if (body.category !== undefined) fields.category = body.category;
    if (body.price !== undefined) fields.price = Number(body.price) || 0;
    if (body.status !== undefined) fields.status = body.status;
    if (body.is_public !== undefined) fields.is_public = Boolean(body.is_public);

    await updatePwaApp(params.id, fields);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update app";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await deletePwaApp(params.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete app";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
