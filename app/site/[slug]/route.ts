import { NextRequest, NextResponse } from "next/server";
import { getGeneratedSite } from "@/lib/generatedSitesApi";

export async function GET(
  _request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const { slug } = params;
  const html = await getGeneratedSite(slug);

  if (!html) {
    return new NextResponse("ไม่พบเว็บไซต์ที่ร้องขอ", { status: 404 });
  }

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
