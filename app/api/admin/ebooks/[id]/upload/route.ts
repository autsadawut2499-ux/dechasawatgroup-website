import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabaseServer";
import {
  EBOOK_ASSETS_BUCKET,
  EBOOK_FILES_BUCKET,
  EBOOK_LOCALES,
  type EbookLocale,
  getEbookAssetPublicUrl,
  updateEbook,
  upsertEbookFile,
} from "@/lib/ebooksApi";

type UploadKind = "cover" | "sample" | "file";

/**
 * Multipart upload for an ebook asset.
 *   kind=cover  → public bucket "ebook-assets", saved to cover_url
 *   kind=sample → public bucket "ebook-assets", saved to sample_url (free preview)
 *   kind=file   → private bucket "ebook-files", saved to file_path + file_type
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const kind = (request.nextUrl.searchParams.get("kind") || "cover") as UploadKind;
    if (!["cover", "sample", "file"].includes(kind)) {
      return NextResponse.json({ error: "kind ไม่ถูกต้อง" }, { status: 400 });
    }

    const form = await request.formData();
    const file = form.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "กรุณาเลือกไฟล์" }, { status: 400 });
    }

    const sb = getServerSupabase();
    if (!sb) {
      return NextResponse.json({ error: "Supabase ยังไม่ได้ตั้งค่า" }, { status: 503 });
    }

    const safeName = file.name.replace(/[^a-z0-9.]/gi, "_").toLowerCase();
    const isPrivateFile = kind === "file";

    // Per-language assets: any kind can target a locale; book files must have one.
    const langParam = request.nextUrl.searchParams.get("lang");
    const locale: EbookLocale | null = EBOOK_LOCALES.includes(langParam as EbookLocale)
      ? (langParam as EbookLocale)
      : isPrivateFile
        ? "th"
        : null;

    const langPrefix = locale ? `${locale}-` : "";
    const filename = `${langPrefix}${Date.now()}-${safeName}`;
    const bucket = isPrivateFile ? EBOOK_FILES_BUCKET : EBOOK_ASSETS_BUCKET;
    const folder =
      kind === "cover" ? "covers" : kind === "sample" ? "samples" : "books";
    const path = `${folder}/${id}/${filename}`;

    const buffer = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await sb.storage
      .from(bucket)
      .upload(path, buffer, {
        contentType: file.type || "application/octet-stream",
        upsert: true,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    if (isPrivateFile) {
      const ext = safeName.split(".").pop() || "pdf";
      const fileType = ext === "epub" ? "epub" : "pdf";
      if (locale) {
        await upsertEbookFile(id, locale, { file_path: path, file_type: fileType });
      } else {
        await updateEbook(id, { file_path: path, file_type: fileType });
      }
      return NextResponse.json({
        ok: true,
        file_path: path,
        file_type: fileType,
        locale,
      });
    }

    const publicUrl = getEbookAssetPublicUrl(path);
    if (!publicUrl) {
      throw new Error("ไม่สามารถสร้าง Public URL ได้");
    }

    if (locale) {
      // Localized cover / free sample stored on the ebook_files row.
      await upsertEbookFile(id, locale, {
        [kind === "cover" ? "cover_url" : "sample_url"]: publicUrl,
      });
      return NextResponse.json({ ok: true, url: publicUrl, locale });
    }

    if (kind === "cover") {
      await updateEbook(id, { cover_url: publicUrl });
    } else {
      await updateEbook(id, { sample_url: publicUrl });
    }

    return NextResponse.json({ ok: true, url: publicUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : "อัปโหลดล้มเหลว";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
