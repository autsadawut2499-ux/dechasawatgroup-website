import { NextRequest, NextResponse } from "next/server";
import { isSubdomainAvailable } from "@/lib/generatedSitesApi";

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug")?.trim() || "";

  if (!slug) {
    return NextResponse.json({ available: false, error: "Missing slug" }, { status: 400 });
  }

  if (!/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json(
      { available: false, error: "Slug contains invalid characters" },
      { status: 400 }
    );
  }

  try {
    const available = await isSubdomainAvailable(slug);
    return NextResponse.json({ available });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Check failed";
    return NextResponse.json({ available: false, error: message }, { status: 500 });
  }
}
