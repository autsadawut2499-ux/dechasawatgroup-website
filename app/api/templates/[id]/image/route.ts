import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabaseServer";
import { updateTemplateThumbnail } from "@/lib/templatesApi";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const form = await request.formData();
    const file = form.get("image") as File | null;

    if (!file) {
      return NextResponse.json({ error: "กรุณาเลือกไฟล์ภาพ" }, { status: 400 });
    }

    const supabase = getServerSupabase();
    if (!supabase) {
      return NextResponse.json(
        { error: "Supabase ยังไม่ได้ตั้งค่า" },
        { status: 503 }
      );
    }

    const safeName = file.name.replace(/[^a-z0-9.]/gi, "_").toLowerCase();
    const filename = `${Date.now()}-${safeName}`;
    const path = `templates/${id}/${filename}`;

    const buffer = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await supabase.storage
      .from("site-images")
      .upload(path, buffer, {
        contentType: file.type || "image/png",
        upsert: true,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data: publicUrlData } = supabase.storage.from("site-images").getPublicUrl(path);
    const thumbnailUrl = publicUrlData?.publicUrl;

    if (!thumbnailUrl) {
      throw new Error("ไม่สามารถสร้าง Public URL ได้");
    }

    await updateTemplateThumbnail(id, thumbnailUrl);

    return NextResponse.json({ ok: true, thumbnail_url: thumbnailUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : "อัปโหลดภาพล้มเหลว";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
