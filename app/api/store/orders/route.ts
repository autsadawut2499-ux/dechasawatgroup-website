import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { notifyAdminNewStoreOrder } from "@/lib/lineNotify";
import { SITE_URL } from "@/lib/seo";

export const runtime = "nodejs";

interface OrderBody {
  productId?: string;
  productSlug?: string;
  productName?: string;
  productPrice?: number;
  isFree?: boolean;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  customerNote?: string;
}

function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function POST(request: Request) {
  let body: OrderBody;
  try {
    body = (await request.json()) as OrderBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const customerName = (body.customerName || "").trim();
  const customerEmail = (body.customerEmail || "").trim();
  const customerPhone = (body.customerPhone || "").trim();
  const customerNote = (body.customerNote || "").trim();
  const productName = (body.productName || "").trim();
  const productSlug = (body.productSlug || "").trim();
  const productId = (body.productId || "").trim() || null;
  const productPrice = Number(body.productPrice) || 0;
  const isFree = Boolean(body.isFree) || productPrice <= 0;

  if (!customerName || !customerPhone) {
    return NextResponse.json({ error: "กรุณากรอกชื่อและเบอร์โทร" }, { status: 400 });
  }
  if (!productName || !productSlug) {
    return NextResponse.json({ error: "ไม่พบข้อมูลสินค้า" }, { status: 400 });
  }

  const supabase = getServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase ยังไม่ได้ตั้งค่า" }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("store_orders")
    .insert({
      product_id: productId,
      product_slug: productSlug,
      product_name: productName,
      product_price: isFree ? 0 : productPrice,
      is_free: isFree,
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: customerPhone,
      customer_note: customerNote,
      status: "pending",
    })
    .select("id, created_at")
    .single();

  if (error) {
    const missing =
      error.code === "42P01" || /store_orders/i.test(error.message || "") || error.code === "PGRST205";
    return NextResponse.json(
      {
        error: missing
          ? "ยังไม่พบตาราง store_orders — กรุณารัน migration 20260808_2_store_orders.sql"
          : error.message,
      },
      { status: missing ? 503 : 500 }
    );
  }

  const orderId = data.id as string;
  const productUrl = `${SITE_URL}/store/${productSlug}`;
  const priceLabel = isFree
    ? "ฟรี"
    : new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB", maximumFractionDigits: 0 }).format(
        productPrice
      );

  const notifyText = [
    "🛒 ออเดอร์ใหม่จาก Digital Store",
    `รหัส: ${orderId}`,
    `สินค้า: ${productName}`,
    `ราคา: ${priceLabel}`,
    `ลูกค้า: ${customerName}`,
    `โทร: ${customerPhone}`,
    customerEmail ? `อีเมล: ${customerEmail}` : null,
    customerNote ? `หมายเหตุ: ${customerNote}` : null,
    `ลิงก์สินค้า: ${productUrl}`,
    "สถานะ: รอชำระเงิน / รอดำเนินการ",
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

  return NextResponse.json({
    ok: true,
    orderId,
    notified: notifyResult.lineSent || notifyResult.webhookSent,
    notifyErrors: notifyResult.errors,
  });
}
