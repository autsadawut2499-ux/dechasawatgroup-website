import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabaseServer";
import { getStripe, isStripeConfigured, toStripeAmountThb } from "@/lib/stripe";
import { SITE_URL } from "@/lib/seo";
import { notifyAdminNewStoreOrder } from "@/lib/lineNotify";

export const runtime = "nodejs";

interface CheckoutBody {
  productId?: string;
  productSlug?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  customerNote?: string;
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}

export async function POST(request: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      {
        error:
          "ยังไม่ได้ตั้งค่า Stripe — เพิ่ม STRIPE_SECRET_KEY และ NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ใน .env.local",
      },
      { status: 503 }
    );
  }

  let body: CheckoutBody;
  try {
    body = (await request.json()) as CheckoutBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const customerName = (body.customerName || "").trim();
  const customerEmail = (body.customerEmail || "").trim();
  const customerPhone = (body.customerPhone || "").trim();
  const customerNote = (body.customerNote || "").trim();
  const productSlug = (body.productSlug || "").trim();
  const productIdRaw = (body.productId || "").trim();

  if (!customerName || !customerPhone) {
    return NextResponse.json({ error: "กรุณากรอกชื่อและเบอร์โทร" }, { status: 400 });
  }
  // Guest checkout — email optional (Stripe can collect it on the hosted page).
  if (!productSlug) {
    return NextResponse.json({ error: "ไม่พบข้อมูลสินค้า" }, { status: 400 });
  }

  const supabase = getServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase ยังไม่ได้ตั้งค่า" }, { status: 503 });
  }

  // Always load price/name from DB — never trust client-submitted amounts.
  let productQuery = supabase
    .from("store_products")
    .select("id, slug, name, price, is_free, source_file_url, published")
    .eq("slug", productSlug)
    .eq("published", true)
    .maybeSingle();

  if (productIdRaw && isUuid(productIdRaw)) {
    productQuery = supabase
      .from("store_products")
      .select("id, slug, name, price, is_free, source_file_url, published")
      .eq("id", productIdRaw)
      .eq("published", true)
      .maybeSingle();
  }

  const { data: product, error: productError } = await productQuery;
  if (productError) {
    return NextResponse.json({ error: productError.message }, { status: 500 });
  }
  if (!product) {
    return NextResponse.json(
      { error: "ไม่พบสินค้านี้ หรือยังไม่ได้เผยแพร่" },
      { status: 404 }
    );
  }

  const price = Number(product.price) || 0;
  const isFree = Boolean(product.is_free) || price <= 0;
  if (isFree) {
    return NextResponse.json(
      { error: "สินค้าฟรีไม่ต้องชำระผ่าน Stripe — ใช้ปุ่มยืนยันรับสินค้าแทน" },
      { status: 400 }
    );
  }

  const amount = toStripeAmountThb(price);
  if (amount < 1000) {
    // Stripe THB minimum is typically ฿10.00
    return NextResponse.json({ error: "ยอดชำระต่ำเกินไปสำหรับ Stripe (ขั้นต่ำประมาณ ฿10)" }, { status: 400 });
  }

  const { data: order, error: orderError } = await supabase
    .from("store_orders")
    .insert({
      product_id: product.id,
      product_slug: product.slug,
      product_name: product.name,
      product_price: price,
      is_free: false,
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: customerPhone,
      customer_note: customerNote,
      status: "pending",
      download_url: product.source_file_url || "",
    })
    .select("id")
    .single();

  if (orderError) {
    const missing =
      orderError.code === "42P01" ||
      /store_orders/i.test(orderError.message || "") ||
      orderError.code === "PGRST205" ||
      /download_url|stripe_session/i.test(orderError.message || "");
    return NextResponse.json(
      {
        error: missing
          ? "ตาราง store_orders ยังไม่พร้อม — รัน migration 20260808_2_store_orders.sql และ 20260812_2_store_orders_stripe.sql"
          : orderError.message,
      },
      { status: missing ? 503 : 500 }
    );
  }

  const orderId = order.id as string;
  const origin = request.headers.get("origin") || SITE_URL;
  const stripe = getStripe();

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      ...(customerEmail ? { customer_email: customerEmail } : {}),
      client_reference_id: orderId,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "thb",
            unit_amount: amount,
            product_data: {
              name: product.name,
              description: `Digital Store · ${product.slug}`,
              metadata: {
                product_id: product.id,
                product_slug: product.slug,
              },
            },
          },
        },
      ],
      metadata: {
        order_id: orderId,
        product_id: product.id,
        product_slug: product.slug,
        customer_phone: customerPhone,
        guest_checkout: "1",
      },
      // Guest Checkout: return to /success with session_id — no membership required.
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/store/checkout/cancel?order_id=${orderId}&slug=${encodeURIComponent(product.slug)}`,
      locale: "th",
    });

    if (!session.url) {
      return NextResponse.json({ error: "Stripe ไม่ได้คืน Checkout URL" }, { status: 502 });
    }

    await supabase
      .from("store_orders")
      .update({ stripe_session_id: session.id })
      .eq("id", orderId);

    const priceLabel = new Intl.NumberFormat("th-TH", {
      style: "currency",
      currency: "THB",
      maximumFractionDigits: 0,
    }).format(price);

    void notifyAdminNewStoreOrder(
      [
        "🛒 ออเดอร์รอชำระเงิน (Stripe Checkout)",
        `รหัสออเดอร์: ${orderId}`,
        `สินค้า: ${product.name}`,
        `ราคา: ${priceLabel}`,
        `ลูกค้า: ${customerName}`,
        `โทร: ${customerPhone}`,
        `อีเมล: ${customerEmail}`,
        customerNote ? `หมายเหตุ: ${customerNote}` : null,
        `Session: ${session.id}`,
      ]
        .filter(Boolean)
        .join("\n")
    );

    return NextResponse.json({
      ok: true,
      orderId,
      sessionId: session.id,
      url: session.url,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "สร้าง Stripe Checkout ไม่สำเร็จ";
    await supabase.from("store_orders").update({ status: "cancelled" }).eq("id", orderId);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
