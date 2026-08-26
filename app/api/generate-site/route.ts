import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { buildGenerateSitePrompt } from "@/lib/generateSitePrompt";
import { isSubdomainAvailable, saveGeneratedSite } from "@/lib/generatedSitesApi";
import { isSupportedLocale } from "@/lib/i18n";
import { callGeminiWithAutoContinue, GeminiError } from "@/lib/gemini";
import {
  deductTokens,
  getEstimatedTokensPerCall,
  getSiteTokens,
  setSiteTokenPlan,
} from "@/lib/token-service";
import { getPlanById } from "@/lib/pricing";

const RESERVED_SUBDOMAINS = new Set([
  "www",
  "api",
  "admin",
  "editor",
  "site",
  "store",
  "blog",
  "legal",
  "templates",
  "mail",
  "ftp",
  "cdn",
  "app",
]);

function cleanSubdomain(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

function getRootHost() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.dechasawatgroup.com";
  try {
    const host = new URL(siteUrl).host;
    return host.replace(/^www\./, "");
  } catch {
    return "dechasawatgroup.com";
  }
}

async function generateSubdomain(input: string, preferred?: string) {
  let base = cleanSubdomain(preferred || input);
  if (!base) base = crypto.randomBytes(3).toString("hex");

  let subdomain = base;
  let counter = 1;

  while (RESERVED_SUBDOMAINS.has(subdomain) || !(await isSubdomainAvailable(subdomain))) {
    const suffix = counter === 1 ? "" : `-${counter}`;
    subdomain = `${base}${suffix}`;
    counter += 1;

    if (counter > 99) {
      subdomain = `${base}-${crypto.randomBytes(2).toString("hex")}`;
      break;
    }
  }

  return subdomain;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      business_name,
      business_type,
      color_theme,
      user_custom_notes,
      slug,
      customer_email,
      customer_name,
      customer_phone,
      default_locale,
      planId,
    } = body;

    const selectedPlanId = planId || "standard";

    if (!business_name || !business_type || !color_theme) {
      return NextResponse.json(
        { error: "กรุณากรอกชื่อแบรนด์ ประเภทธุรกิจ และโทนสี" },
        { status: 400 }
      );
    }

    const locale = isSupportedLocale(default_locale) ? default_locale : "th";
    const subdomain = await generateSubdomain(business_name, slug);

    const plan = getPlanById(selectedPlanId);
    if (!plan) {
      return NextResponse.json({ error: "ไม่พบแพ็กเกจทีเลือก" }, { status: 400 });
    }

    const existingTokens = await getSiteTokens(subdomain);
    const quota = existingTokens?.quota ?? plan.tokens;
    const used = existingTokens?.used ?? 0;
    const estimate = getEstimatedTokensPerCall();

    if (used + estimate > quota) {
      return NextResponse.json(
        {
          error: "Token ไม่พอสำหรับการสร้างเว็บครั้งนี้ กรุณาอัปเกรดแพ็กเกจ",
          tokensUsed: used,
          tokensRemaining: quota - used,
        },
        { status: 402 }
      );
    }

    const prompt = buildGenerateSitePrompt({
      business_name,
      business_type,
      color_theme,
      user_custom_notes,
      locale,
    });

    const { html, model, tokensUsed } = await callGeminiWithAutoContinue(prompt, locale);

    await saveGeneratedSite(subdomain, html, {
      business_name,
      business_type,
      color_theme,
      user_custom_notes,
      customer_email,
      customer_name,
      customer_phone,
      default_locale: locale,
    });

    await setSiteTokenPlan(subdomain, selectedPlanId);
    const deduct = await deductTokens(subdomain, tokensUsed);
    const tokensRemaining = deduct.remaining;

    const rootHost = getRootHost();
    const siteUrl = `https://${subdomain}.${rootHost}`;
    const customPathUrl = `https://${rootHost}/${subdomain}`;
    const previewUrl = `/${subdomain}`;

    return NextResponse.json({
      subdomain,
      url: siteUrl,
      custom_url: customPathUrl,
      preview_url: previewUrl,
      status: "draft",
      model,
      planId: selectedPlanId,
      tokensUsed,
      tokensRemaining,
      tokensQuota: deduct.quota,
    });
  } catch (err) {
    if (err instanceof GeminiError) {
      return NextResponse.json(
        {
          error: err.message,
          status: err.status,
          model: err.model,
          detail: err.detail,
        },
        { status: err.status || 502 }
      );
    }
    const message = err instanceof Error ? err.message : "เกิดข้อผิดพลาดไม่ทราบสาเหตุ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
