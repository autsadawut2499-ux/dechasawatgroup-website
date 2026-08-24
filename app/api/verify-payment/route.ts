import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { publishSite } from "@/lib/generatedSitesApi";

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { session_id, slug } = body;

    if (!session_id || !slug) {
      return NextResponse.json(
        { error: "กรุณาระบุ session_id และ slug" },
        { status: 400 }
      );
    }

    if (!STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: "STRIPE_SECRET_KEY ยังไม่ได้ตั้งค่า" },
        { status: 503 }
      );
    }

    const stripe = new Stripe(STRIPE_SECRET_KEY, {
      apiVersion: "2024-06-20" as Stripe.LatestApiVersion,
    });

    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (session.metadata?.slug !== slug) {
      return NextResponse.json(
        { error: "Session ไม่ตรงกับ slug นี้" },
        { status: 400 }
      );
    }

    if (session.payment_status !== "paid") {
      return NextResponse.json(
        { error: "ยังไม่มีการชำระเงิน" },
        { status: 402 }
      );
    }

    const plan = session.metadata?.plan || "monthly";
    const subscriptionId = session.subscription?.toString();
    const customerId = session.customer?.toString();

    await publishSite(slug, plan, subscriptionId, customerId);

    return NextResponse.json({ success: true, status: "published" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "เกิดข้อผิดพลาด";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
