import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getSiteStatus } from "@/lib/generatedSitesApi";

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
const STRIPE_PRICE_MONTHLY = process.env.STRIPE_PRICE_MONTHLY;
const STRIPE_PRICE_ANNUAL = process.env.STRIPE_PRICE_ANNUAL;
const STRIPE_PRICE_ONETIME = process.env.STRIPE_PRICE_ONETIME;

function getRootUrl() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.dechasawatgroup.com";
  try {
    return new URL(siteUrl).origin;
  } catch {
    return "https://www.dechasawatgroup.com";
  }
}

const planPrices: Record<string, string | undefined> = {
  monthly: STRIPE_PRICE_MONTHLY,
  annual: STRIPE_PRICE_ANNUAL,
  onetime: STRIPE_PRICE_ONETIME,
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { slug, plan, method = "card" } = body;

    if (!slug || !plan || !planPrices[plan]) {
      return NextResponse.json(
        { error: "กรุณาระบุ slug และแพลนทีถูกต้อง" },
        { status: 400 }
      );
    }

    if (!STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: "STRIPE_SECRET_KEY ยังไม่ได้ตั้งค่า" },
        { status: 503 }
      );
    }

    if (!planPrices[plan]) {
      return NextResponse.json(
        { error: `STRIPE_PRICE_${plan.toUpperCase()} ยังไม่ได้ตั้งค่า` },
        { status: 503 }
      );
    }

    const site = await getSiteStatus(slug);
    if (!site) {
      return NextResponse.json(
        { error: "ไม่พบเว็บไซต์ที่ต้องการชำระเงิน" },
        { status: 404 }
      );
    }

    if (site.status === "published") {
      return NextResponse.json(
        { error: "เว็บไซต์นี้ถูก Publish แล้ว" },
        { status: 400 }
      );
    }

    const stripe = new Stripe(STRIPE_SECRET_KEY, {
      apiVersion: "2024-06-20" as Stripe.LatestApiVersion,
    });

    const rootUrl = getRootUrl();
    const encodedSlug = encodeURIComponent(slug);

    const isOneTime = plan === "onetime";
    const paymentMethods: string[] = isOneTime
      ? method === "promptpay"
        ? ["promptpay"]
        : ["card"]
      : ["card"];

    const session = await stripe.checkout.sessions.create({
      mode: isOneTime ? "payment" : "subscription",
      payment_method_types: paymentMethods,
      line_items: [
        {
          price: planPrices[plan]!,
          quantity: 1,
        },
      ],
      metadata: {
        slug,
        plan,
        method,
      },
      success_url: `${rootUrl}/editor?slug=${encodedSlug}&status=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${rootUrl}/editor?slug=${encodedSlug}&paywall=1&status=cancel`,
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "ไม่สามารถสร้าง Checkout Session ได้" },
        { status: 500 }
      );
    }

    return NextResponse.json({ url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "เกิดข้อผิดพลาด";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
