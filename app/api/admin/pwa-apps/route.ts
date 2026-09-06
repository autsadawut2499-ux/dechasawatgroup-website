import { NextRequest, NextResponse } from "next/server";
import { createPwaApp, listAllPwaApps } from "@/lib/pwaApps";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function GET() {
  try {
    const apps = await listAllPwaApps();
    return NextResponse.json({ apps });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load apps";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, tagline, description, url, category, price, status, is_public } = body || {};

    if (!name || !url) {
      return NextResponse.json({ error: "กรุณาระบุชื่อแอปและ URL" }, { status: 400 });
    }

    const app = await createPwaApp({
      name,
      tagline: tagline || null,
      description: description || null,
      url,
      category: category || null,
      price: Number(price) || 0,
      status: status || "draft",
      is_public: Boolean(is_public),
    });

    return NextResponse.json({ app });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create app";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
