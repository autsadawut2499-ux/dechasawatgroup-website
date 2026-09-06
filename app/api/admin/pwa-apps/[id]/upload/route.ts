import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabaseServer";
import { EBOOK_ASSETS_BUCKET, getEbookAssetPublicUrl } from "@/lib/ebooksApi";
import { updatePwaApp } from "@/lib/pwaApps";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

/** Uploads a square app icon into the public assets bucket (pwa-icons/...). */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const sb = getServerSupabase();
    if (!sb) {
      return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "กรุณาแนบไฟล์" }, { status: 400 });
    }
    if (file.size > 4 * 1024 * 1024) {
      return NextResponse.json({ error: "ไฟล์ใหญ่เกิน 4MB" }, { status: 400 });
    }

    const safeName = file.name.replace(/[^a-z0-9.]/gi, "_").toLowerCase();
    const path = `pwa-icons/${id}/${Date.now()}-${safeName}`;

    const buffer = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await sb.storage
      .from(EBOOK_ASSETS_BUCKET)
      .upload(path, buffer, {
        contentType: file.type || "image/png",
        upsert: true,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const publicUrl = getEbookAssetPublicUrl(path);
    if (!publicUrl) {
      throw new Error("ไม่สามารถสร้าง Public URL ได้");
    }

    await updatePwaApp(id, { icon_url: publicUrl });
    return NextResponse.json({ ok: true, url: publicUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : "อัปโหลดล้มเหลว";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
