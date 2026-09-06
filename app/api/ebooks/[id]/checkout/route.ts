import { NextRequest, NextResponse } from "next/server";
import { getStripe, isStripeConfigured, toStripeAmountThb } from "@/lib/stripe";
import { createEbookOrder, getEbookById, resolveEbookFilePath } from "@/lib/ebooksApi";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.dechasawatgroup.com").replace(
  /\/$/,
  ""
);

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;

  try {
    const ebook = await getEbookById(id);
    if (!ebook || ebook.status !== "published" || !ebook.is_public) {
      return NextResponse.json({ error: "ไม่พบ E-Book" }, { status: 404 });
    }

    const deliverable = await resolveEbookFilePath(ebook);
    if (!deliverable) {
      return NextResponse.json(
        { error: "E-Book นี้ยังไม่มีไฟล์ให้ดาวน์โหลด" },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const email = typeof body?.email === "string" && body.email.trim() ? body.email.trim() : null;
    const lang = typeof body?.lang === "string" && body.lang.trim() ? body.lang.trim() : null;

    // Per-language sales require the buyer to pick an uploaded locale.
    const perLocale = ebook.purchase_scope === "per_locale";
    if (perLocale) {
      if (!lang) {
        return NextResponse.json(
          { error: "กรุณาเลือกภาษาของ E-Book" },
          { status: 400 }
        );
      }
      const target = await resolveEbookFilePath(ebook, lang);
      if (!target) {
        return NextResponse.json(
          { error: "ไม่มีไฟล์สำหรับภาษาที่เลือก" },
          { status: 400 }
        );
      }
    }

    // Free ebooks don't need Stripe — the verify endpoint handles them.
    if (Number(ebook.price) <= 0) {
      const sessionId = `free_${ebook.id}_${Date.now()}`;
      await createEbookOrder({
        ebook_id: ebook.id,
        session_id: sessionId,
        email,
        amount: 0,
        locale: lang,
      });
      return NextResponse.json({ free: true, ebook_id: ebook.id, session_id: sessionId });
    }

    if (!isStripeConfigured()) {
      return NextResponse.json({ error: "Stripe is not configured" }, { status: 503 });
    }

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card", "promptpay"],
      customer_email: email ?? undefined,
      line_items: [
        {
          price_data: {
            currency: "thb",
            unit_amount: toStripeAmountThb(Number(ebook.price)),
            product_data: {
              name: `E-Book: ${ebook.title}`,
              description: ebook.tagline ?? ebook.description ?? undefined,
              images: ebook.cover_url ? [ebook.cover_url] : undefined,
            },
          },
          quantity: 1,
        },
      ],
      success_url: `${SITE_URL}/ebook/success?session_id={CHECKOUT_SESSION_ID}&ebook_id=${id}`,
      cancel_url: `${SITE_URL}/ebook/${id}?canceled=1`,
      metadata: {
        type: "ebook",
        ebookId: id,
        locale: lang ?? "",
      },
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "ไม่สามารถสร้าง Checkout Session ได้" },
        { status: 500 }
      );
    }

    await createEbookOrder({
      ebook_id: ebook.id,
      session_id: session.id,
      email,
      amount: Number(ebook.price),
      locale: lang,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create checkout session";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
