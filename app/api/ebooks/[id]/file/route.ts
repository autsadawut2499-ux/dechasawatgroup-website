import { NextRequest, NextResponse } from "next/server";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { getServerSupabase } from "@/lib/supabaseServer";
import {
  createEbookFileSignedUrl,
  getEbookById,
  recordEbookDownload,
  resolveEbookFilePath,
} from "@/lib/ebooksApi";

/**
 * Unlocks the book file after payment. Redirects to a short-lived signed URL
 * on the private "ebook-files" bucket.
 *   ?mode=inline    → opens in the browser (Instant Read)
 *   ?mode=download  → forces a download dialog
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  const sessionId = request.nextUrl.searchParams.get("session_id") || "";
  const mode = request.nextUrl.searchParams.get("mode") === "download" ? "download" : "inline";
  let lang = request.nextUrl.searchParams.get("lang");

  try {
    const ebook = await getEbookById(id);
    if (!ebook) {
      return NextResponse.json({ error: "ไม่พบไฟล์ E-Book" }, { status: 404 });
    }

    if (!sessionId) {
      return NextResponse.json({ error: "กรุณาระบุ session_id" }, { status: 400 });
    }

    if (sessionId.startsWith("free_")) {
      const sb = getServerSupabase();
      const { data: order } = sb
        ? await sb
            .from("ebook_orders")
            .select("id,status")
            .eq("session_id", sessionId)
            .eq("ebook_id", id)
            .single()
        : { data: null };

      if (!order || order.status !== "paid") {
        return NextResponse.json({ error: "ยังไม่ได้ยืนยันสิทธิ์" }, { status: 402 });
      }
    } else {
      if (!isStripeConfigured()) {
        return NextResponse.json({ error: "Stripe is not configured" }, { status: 503 });
      }
      const stripe = getStripe();
      const session = await stripe.checkout.sessions.retrieve(sessionId);

      if (session.metadata?.type !== "ebook" || session.metadata?.ebookId !== id) {
        return NextResponse.json({ error: "Session ไม่ตรงกับ E-Book นี้" }, { status: 403 });
      }
      if (session.payment_status !== "paid") {
        return NextResponse.json({ error: "ยังไม่มีการชำระเงิน" }, { status: 402 });
      }

      // Per-language purchases unlock only the locale that was paid for.
      if (ebook.purchase_scope === "per_locale") {
        const paidLocale = session.metadata?.locale || null;
        if (paidLocale) {
          if (lang && lang !== paidLocale) {
            return NextResponse.json(
              { error: "สิทธิ์นี้ใช้ได้เฉพาะภาษาที่ชำระเงิน" },
              { status: 403 }
            );
          }
          if (!lang) lang = paidLocale;
        }
      }
    }

    const target = await resolveEbookFilePath(ebook, lang);
    if (!target) {
      return NextResponse.json(
        { error: "ไม่มีไฟล์สำหรับภาษานี้" },
        { status: 404 }
      );
    }

    const baseName = ebook.title.replace(/[^a-z0-9ก-๙ _-]/gi, "").trim() || "ebook";
    const langSuffix = lang ? `-${lang}` : "";
    const filename = `${baseName}${langSuffix}.${target.file_type === "epub" ? "epub" : "pdf"}`;
    const signedUrl = await createEbookFileSignedUrl(
      target.file_path,
      mode === "download" ? { download: filename } : undefined
    );

    if (!signedUrl) {
      return NextResponse.json({ error: "ไม่สามารถสร้างลิงก์ไฟล์ได้" }, { status: 500 });
    }

    if (mode === "download") {
      recordEbookDownload(ebook.id).catch(() => {});
    }

    return NextResponse.redirect(signedUrl);
  } catch (err) {
    const message = err instanceof Error ? err.message : "เกิดข้อผิดพลาด";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
