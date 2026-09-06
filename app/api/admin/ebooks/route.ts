import { NextRequest, NextResponse } from "next/server";
import { createEbook, listAllEbooks } from "@/lib/ebooksApi";

export async function GET() {
  try {
    const ebooks = await listAllEbooks();
    return NextResponse.json({ ebooks });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load ebooks";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      tagline,
      description,
      author,
      hashtags,
      price,
      status,
      is_public,
    } = body;

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const id = await createEbook({
      title,
      tagline: tagline || null,
      description: description || null,
      author: author || null,
      hashtags: Array.isArray(hashtags)
        ? hashtags.map((t: string) => String(t).trim()).filter(Boolean)
        : typeof hashtags === "string"
          ? hashtags.split(",").map((t) => t.trim()).filter(Boolean)
          : [],
      price: Number(price || 0),
      status: status || "draft",
      is_public: Boolean(is_public),
      purchase_scope: body.purchase_scope === "per_locale" ? "per_locale" : "all",
    });

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create ebook";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
