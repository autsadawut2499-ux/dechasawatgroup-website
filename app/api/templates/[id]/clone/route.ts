import { NextRequest, NextResponse } from "next/server";
import { cloneTemplateToSite } from "@/lib/templatesApi";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;

  try {
    const body = await request.json();
    const { subdomain, business_name, customer_phone, default_locale } = body;

    if (!subdomain || !business_name || !customer_phone) {
      return NextResponse.json(
        { error: "subdomain, business_name and customer_phone are required" },
        { status: 400 }
      );
    }

    const result = await cloneTemplateToSite(id, subdomain, {
      business_name,
      customer_phone,
      default_locale,
    });

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to clone template";
    const status = message.includes("not found") ? 404 : message.includes("already taken") ? 409 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
