import { NextRequest, NextResponse } from "next/server";
import { getSiteOwnerPhone, updateGeneratedSiteHtml } from "@/lib/generatedSitesApi";

const MAX_HTML_SIZE = 2_000_000; // ~2 MB

export async function POST(request: NextRequest) {
  try {
    const { slug, phone, html } = await request.json();

    if (!slug || typeof slug !== "string") {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }
    if (!phone || typeof phone !== "string") {
      return NextResponse.json({ error: "Missing phone" }, { status: 400 });
    }
    if (!html || typeof html !== "string") {
      return NextResponse.json({ error: "Missing html" }, { status: 400 });
    }
    if (html.length > MAX_HTML_SIZE) {
      return NextResponse.json(
        { error: "HTML is too large. Maximum 2 MB." },
        { status: 413 }
      );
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

    await updateGeneratedSiteHtml(slug, html);

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Save failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
