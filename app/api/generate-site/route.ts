import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { buildContinuationPrompt, buildGenerateSitePrompt } from "@/lib/generateSitePrompt";
import { isSubdomainAvailable, saveGeneratedSite } from "@/lib/generatedSitesApi";
import { isSupportedLocale } from "@/lib/i18n";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL;
const GEMINI_MODELS = GEMINI_MODEL
  ? [GEMINI_MODEL]
  : [
      "gemini-3.5-flash-latest",
      "gemini-3.5-flash",
      "gemini-2.5-flash-latest",
      "gemini-1.5-flash-latest",
      "gemini-1.5-pro-latest",
      "gemini-1.5-flash",
      "gemini-1.5-pro",
    ];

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

function extractHtmlFromMarkdown(raw: string) {
  const htmlMatch = raw.match(/```html\s?([\s\S]*?)```/);
  if (htmlMatch?.[1]) return htmlMatch[1].trim();
  const codeMatch = raw.match(/```\s?([\s\S]*?)```/);
  if (codeMatch?.[1]) return codeMatch[1].trim();
  return raw.trim();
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
    } = body;

    if (!business_name || !business_type || !color_theme) {
      return NextResponse.json(
        { error: "กรุณากรอกชื่อแบรนด์ ประเภทธุรกิจ และโทนสี" },
        { status: 400 }
      );
    }

    if (!GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY ยังไม่ได้ตั้งค่า กรุณาเพิ่มใน .env.local / Vercel ก่อนใช้งาน" },
        { status: 503 }
      );
    }

    const locale = isSupportedLocale(default_locale) ? default_locale : "th";

    const prompt = buildGenerateSitePrompt({
      business_name,
      business_type,
      color_theme,
      user_custom_notes,
      locale,
    });

    let lastError: { status: number; model: string; detail: string } | null = null;
    let activeModel: string | null = null;
    let accumulatedRaw = "";
    let htmlParts: string[] = [];
    let continueCount = 0;
    const maxContinuations = 3;

    for (const model of GEMINI_MODELS) {
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;

      const apiRes = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.75, maxOutputTokens: 8192 },
        }),
      });

      if (apiRes.ok) {
        activeModel = model;
        const data = await apiRes.json();
        const part = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
        const finishReason = data?.candidates?.[0]?.finishReason;
        accumulatedRaw += part;
        htmlParts.push(extractHtmlFromMarkdown(part));

        console.log("Gemini API success:", { model, finishReason, chars: part.length });

        if (finishReason === "MAX_TOKENS" || finishReason === "OTHER" || part.trim().endsWith("...")) {
          while (continueCount < maxContinuations) {
            continueCount++;
            const continuePrompt = buildContinuationPrompt(accumulatedRaw, locale);
            const continueRes = await fetch(apiUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ parts: [{ text: continuePrompt }] }],
                generationConfig: { temperature: 0.75, maxOutputTokens: 8192 },
              }),
            });

            if (!continueRes.ok) {
              const err = await continueRes.text();
              console.error("Gemini continue error:", { status: continueRes.status, model, detail: err });
              break;
            }

            const continueData = await continueRes.json();
            const continuePart = continueData?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
            const continueReason = continueData?.candidates?.[0]?.finishReason;
            accumulatedRaw += continuePart;
            htmlParts.push(extractHtmlFromMarkdown(continuePart));

            console.log("Gemini continue:", { attempt: continueCount, finishReason: continueReason, chars: continuePart.length });

            if (continueReason === "STOP" || continueReason === "MAX_TOKENS") {
              // If it still hit MAX_TOKENS we keep iterating until the limit or STOP
            }

            if (continueReason === "STOP" || continuePart.trim().length === 0) {
              break;
            }
          }
        }

        break;
      }

      const err = await apiRes.text();
      console.error("Gemini API error:", { status: apiRes.status, model, detail: err });
      lastError = { status: apiRes.status, model, detail: err };

      const isRetryable = apiRes.status === 503 || apiRes.status === 429 || apiRes.status === 404;
      if (!isRetryable) break;
    }

    if (!activeModel) {
      return NextResponse.json(
        {
          error: "Gemini API ตอบกลับผิดพลาด",
          status: lastError?.status,
          model: lastError?.model,
          detail: lastError?.detail,
        },
        { status: 502 }
      );
    }

    const html = htmlParts.join("").trim();
    const subdomain = await generateSubdomain(business_name, slug);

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
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "เกิดข้อผิดพลาดไม่ทราบสาเหตุ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
