import { NextRequest, NextResponse } from "next/server";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { markEbookOrderPaid } from "@/lib/ebooksApi";

/**
 * Confirms a purchase after the Stripe redirect. PromptPay payments settle
 * asynchronously, so this returns { status: "pending" } until Stripe reports
 * the session paid — the success page polls this endpoint.
 */
export async function POST(request: NextRequest) {
  try {
    const { session_id, ebook_id } = await request.json();

    if (!session_id || typeof session_id !== "string") {
      return NextResponse.json({ error: "กรุณาระบุ session_id" }, { status: 400 });
    }

    // Free-ebook access token created by the checkout route.
    if (session_id.startsWith("free_")) {
      const order = await markEbookOrderPaid(session_id);
      if (!order) {
        return NextResponse.json({ error: "ไม่พบคำสั่งซื้อ" }, { status: 404 });
      }
      return NextResponse.json({
        status: "paid",
        ebook_id: order.ebook_id,
        locale: order.locale ?? null,
        free: true,
      });
    }

    if (!isStripeConfigured()) {
      return NextResponse.json({ error: "Stripe is not configured" }, { status: 503 });
    }

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (session.metadata?.type !== "ebook" || !session.metadata?.ebookId) {
      return NextResponse.json({ error: "Session ไม่ใช่การซื้อ E-Book" }, { status: 400 });
    }

    if (ebook_id && session.metadata.ebookId !== ebook_id) {
      return NextResponse.json({ error: "Session ไม่ตรงกับ E-Book นี้" }, { status: 400 });
    }

    if (session.payment_status !== "paid") {
      // PromptPay (and other async methods) need time for the buyer to scan/pay.
      return NextResponse.json({ status: "pending", ebook_id: session.metadata.ebookId });
    }

    await markEbookOrderPaid(session_id);

    return NextResponse.json({
      status: "paid",
      ebook_id: session.metadata.ebookId,
      locale: session.metadata.locale || null,
      email: session.customer_details?.email ?? null,
      amount: (session.amount_total ?? 0) / 100,
      currency: session.currency ?? "thb",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "เกิดข้อผิดพลาด";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
