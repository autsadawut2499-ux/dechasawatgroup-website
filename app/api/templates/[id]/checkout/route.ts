import { NextRequest, NextResponse } from "next/server";
import { getStripe, isStripeConfigured, toStripeAmountThb } from "@/lib/stripe";
import { getTemplate } from "@/lib/templatesApi";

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
    const template = await getTemplate(id);
    if (!template) {
      return NextResponse.json({ error: "Template not found" }, { status: 404 });
    }

    const body = await request.json();
    const { subdomain, business_name, customer_phone, default_locale } = body;

    if (!subdomain || !business_name || !customer_phone) {
      return NextResponse.json(
        { error: "subdomain, business_name and customer_phone are required" },
        { status: 400 }
      );
    }

    const cleanSubdomain = subdomain
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]/g, "")
      .replace(/--+/g, "-");

    if (!cleanSubdomain) {
      return NextResponse.json({ error: "Invalid subdomain" }, { status: 400 });
    }

    // Free templates should use /clone directly, not checkout.
    if (template.price <= 0) {
      return NextResponse.json(
        { error: "Free templates should use the clone endpoint" },
        { status: 400 }
      );
    }

    if (!isStripeConfigured()) {
      return NextResponse.json({ error: "Stripe is not configured" }, { status: 503 });
    }

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card", "promptpay"],
      line_items: [
        {
          price_data: {
            currency: "thb",
            unit_amount: toStripeAmountThb(Number(template.price)),
            product_data: {
              name: template.title,
              description: template.description ?? undefined,
              images: template.thumbnail_url ? [template.thumbnail_url] : undefined,
            },
          },
          quantity: 1,
        },
      ],
      success_url: `${SITE_URL}/templates?session_id={CHECKOUT_SESSION_ID}&template_id=${id}`,
      cancel_url: `${SITE_URL}/templates?template_id=${id}&canceled=1`,
      metadata: {
        templateId: id,
        subdomain: cleanSubdomain,
        business_name,
        customer_phone,
        default_locale: default_locale || "th",
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout creation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
