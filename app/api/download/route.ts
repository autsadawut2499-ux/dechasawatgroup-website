import { NextResponse } from "next/server";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import {
  createLocalFileStream,
  resolveLocalDownload,
  resolveRemoteDownloadUrl,
} from "@/lib/storeDownload";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Guest download — no membership.
 * Requires a paid Stripe Checkout session_id, then serves the template file.
 */
export async function GET(request: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json({ error: "Stripe is not configured" }, { status: 503 });
  }

  const sessionId = new URL(request.url).searchParams.get("session_id")?.trim() || "";
  if (!sessionId.startsWith("cs_")) {
    return NextResponse.json({ error: "Missing or invalid session_id" }, { status: 400 });
  }

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return NextResponse.json({ error: "Payment not completed" }, { status: 402 });
    }

    const productSlug = session.metadata?.product_slug?.trim() || "";
    const productId = session.metadata?.product_id?.trim() || "";

    const local = productSlug ? resolveLocalDownload(productSlug) : null;
    if (local) {
      const stream = createLocalFileStream(local.absolutePath);
      return new NextResponse(stream, {
        status: 200,
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Disposition": `attachment; filename="${local.fileName}"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const remoteUrl = await resolveRemoteDownloadUrl(productId || null, productSlug || null);
    if (remoteUrl && /^https?:\/\//i.test(remoteUrl)) {
      return NextResponse.redirect(remoteUrl, 302);
    }

    return NextResponse.json(
      {
        error:
          "ยังไม่พบไฟล์ดาวน์โหลด — วางไฟล์ที่ private/store-downloads/{slug}.zip หรือใส่ Source File URL ในแอดมิน",
      },
      { status: 404 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Download failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
