import { NextRequest, NextResponse } from "next/server";
import { getSiteStatus } from "@/lib/generatedSitesApi";

function getRootHost() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.dechasawatgroup.com";
  try {
    const host = new URL(siteUrl).host;
    return host.replace(/^www\./, "");
  } catch {
    return "dechasawatgroup.com";
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const slug = searchParams.get("slug");

  if (!slug) {
    return NextResponse.json({ error: "ไม่ระบุ slug" }, { status: 400 });
  }

  const site = await getSiteStatus(slug);

  if (!site) {
    return NextResponse.json({ error: "ไม่พบเว็บไซต์" }, { status: 404 });
  }

  const rootHost = getRootHost();
  const targetSlug = site.custom_slug || site.subdomain;

  return NextResponse.json({
    subdomain: site.subdomain,
    custom_slug: site.custom_slug,
    business_name: site.business_name,
    business_type: site.business_type,
    color_theme: site.color_theme,
    user_custom_notes: site.user_custom_notes,
    status: site.status,
    plan: site.plan,
    paid_at: site.paid_at,
    url: `https://${site.subdomain}.${rootHost}`,
    custom_url: `https://${rootHost}/${targetSlug}`,
    preview_url: `/preview/${targetSlug}`,
  });
}
