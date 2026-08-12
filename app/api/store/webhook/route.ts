import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { getServerSupabase } from "@/lib/supabaseServer";
import { notifyAdminNewStoreOrder } from "@/lib/lineNotify";
import { SITE_URL } from "@/lib/seo";

export const runtime = "nodejs";

/** Stripe needs the raw body for signature verification. */
export const dynamic = "force-dynamic";

async function fulfillPaidSession(session: Stripe.Checkout.Session) {
  const supabase = getServerSupabase();
  if (!supabase) {
    throw new Error("Supabase is not configured");
  }

  const orderId = session.metadata?.order_id || session.client_reference_id;
  if (!orderId) {
    throw new Error("Checkout session missing order_id metadata");
  }

  const paymentIntent =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id || null;

  const { data: existing } = await supabase
    .from("store_orders")
    .select("id, status, product_name, product_price, customer_name, customer_email, customer_phone, download_url, product_id")
    .eq("id", orderId)
    .maybeSingle();

  if (!existing) {
    throw new Error(`Order not found: ${orderId}`);
  }

  // Idempotent: already fulfilled
  if (existing.status === "paid" || existing.status === "fulfilled") {
    return { orderId, alreadyPaid: true as const };
  }

  let downloadUrl = existing.download_url || "";
  if (!downloadUrl && existing.product_id) {
    const { data: product } = await supabase
      .from("store_products")
      .select("source_file_url")
      .eq("id", existing.product_id)
      .maybeSingle();
    downloadUrl = product?.source_file_url || "";
  }

  const paidAt = new Date().toISOString();
  const { error } = await supabase
    .from("store_orders")
    .update({
      status: "paid",
      stripe_session_id: session.id,
      stripe_payment_intent: paymentIntent,
      paid_at: paidAt,
      download_url: downloadUrl,
      download_unlocked_at: downloadUrl ? paidAt : null,
    })
    .eq("id", orderId);

  if (error) throw error;

  const priceLabel = new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    maximumFractionDigits: 0,
  }).format(Number(existing.product_price) || 0);

  const notifyText = [
    "✅ ชำระเงินสำเร็จ (Stripe)",
    `รหัสออเดอร์: ${orderId}`,
    `สินค้า: ${existing.product_name}`,
    `ราคา: ${priceLabel}`,
    `ลูกค้า: ${existing.customer_name}`,
    `โทร: ${existing.customer_phone}`,
    existing.customer_email ? `อีเมล: ${existing.customer_email}` : null,
    downloadUrl ? `ดาวน์โหลด: ${downloadUrl}` : "ดาวน์โหลด: ยังไม่มี source_file_url ในสินค้า — กรุณาอัปโหลดในแอดมินแล้วส่งให้ลูกค้าด้วยตนเอง",
    `หน้าสำเร็จ: ${SITE_URL}/store/checkout/success?session_id=${session.id}`,
  ]
    .filter(Boolean)
    .join("\n");

  const notifyResult = await notifyAdminNewStoreOrder(notifyText);
  if (notifyResult.lineSent || notifyResult.webhookSent) {
    await supabase
      .from("store_orders")
      .update({ line_notified_at: new Date().toISOString() })
      .eq("id", orderId);
  }

  return { orderId, alreadyPaid: false as const, downloadUrl };
}

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json({ error: "STRIPE_WEBHOOK_SECRET is not set" }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  const rawBody = await request.text();
  const stripe = getStripe();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    return NextResponse.json({ error: `Webhook Error: ${message}` }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.payment_status === "paid" || session.status === "complete") {
          await fulfillPaidSession(session);
        }
        break;
      }
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object as Stripe.Checkout.Session;
        await fulfillPaidSession(session);
        break;
      }
      default:
        break;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Webhook handler failed";
    console.error("[Stripe webhook]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
