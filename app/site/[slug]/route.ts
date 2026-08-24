import { NextRequest, NextResponse } from "next/server";
import { getGeneratedSite } from "@/lib/generatedSitesApi";
import { determineLocale, SUPPORTED_LOCALES } from "@/lib/i18n";

const ROOT_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.dechasawatgroup.com";

function buildHrefs(slug: string) {
  return SUPPORTED_LOCALES.map(
    (loc) => `<${ROOT_URL}/site/${slug}?lang=${loc}>; rel="alternate"; hreflang="${loc}"`
  ).join(", ");
}

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const { slug } = params;
  const preview = request.nextUrl.searchParams.get("preview") === "1";
  const locale = determineLocale(request);
  const html = await getGeneratedSite(slug, preview, locale);

  if (!html) {
    if (preview) {
      return new NextResponse("ไม่พบเว็บไซต์ที่ร้องขอ", { status: 404 });
    }

    // Redirect visitors to the paywall / editor for unpaid or missing sites
    const redirectUrl = `${ROOT_URL}/editor?slug=${encodeURIComponent(slug)}&paywall=1`;
    return NextResponse.redirect(redirectUrl, { status: 302 });
  }

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Language": locale,
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Vary": "Accept-Language",
      "Link": buildHrefs(slug),
    },
  });
}
