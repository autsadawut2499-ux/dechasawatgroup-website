import { NextRequest, NextResponse } from "next/server";
import { getSiteOwnerPhone } from "@/lib/generatedSitesApi";

export async function POST(request: NextRequest) {
  try {
    const { slug, phone } = await request.json();

    if (!slug || typeof slug !== "string") {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }
    if (!phone || typeof phone !== "string") {
      return NextResponse.json({ error: "Missing phone" }, { status: 400 });
    }

    const ownerPhone = await getSiteOwnerPhone(slug);
    if (!ownerPhone) {
      return NextResponse.json(
        { error: "Site or owner phone not found" },
        { status: 404 }
      );
    }

    const normalizedInput = phone.replace(/\D/g, "");
    const normalizedOwner = ownerPhone.replace(/\D/g, "");

    if (normalizedInput !== normalizedOwner) {
      return NextResponse.json({ error: "Invalid phone number" }, { status: 401 });
    }

    return NextResponse.json({ ok: true, phone: ownerPhone });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Login failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
