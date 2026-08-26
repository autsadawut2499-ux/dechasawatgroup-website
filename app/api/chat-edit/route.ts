import { NextRequest, NextResponse } from "next/server";
import { getGeneratedSite, updateGeneratedSiteHtml } from "@/lib/generatedSitesApi";
import { isSupportedLocale } from "@/lib/i18n";
import { buildChatEditPrompt, type ChatMessage } from "@/lib/chatEditPrompt";
import { callGeminiWithAutoContinue, GeminiError } from "@/lib/gemini";
import {
  deductTokens,
  getEstimatedTokensPerCall,
  getSiteTokens,
} from "@/lib/token-service";

function getRootHost() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.dechasawatgroup.com";
  try {
    const host = new URL(siteUrl).host;
    return host.replace(/^www\./, "");
  } catch {
    return "dechasawatgroup.com";
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: { slug?: string; message?: string; history?: ChatMessage[]; locale?: string } =
      await request.json();
    const { slug, message, history = [], locale = "th" } = body;

    if (!slug || !message) {
      return NextResponse.json(
        { error: "กรุณาระบุ slug และข้อความที่ต้องการแก้ไข" },
        { status: 400 }
      );
    }

    const resolvedLocale = isSupportedLocale(locale) ? locale : "th";
    const currentHtml = await getGeneratedSite(slug, true, resolvedLocale);

    if (!currentHtml) {
      return NextResponse.json({ error: "ไม่พบเว็บไซต์ที่ต้องการแก้ไข" }, { status: 404 });
    }

    const tokens = await getSiteTokens(slug);
    if (tokens?.quota != null) {
      const estimate = getEstimatedTokensPerCall();
      if (tokens.used + estimate > tokens.quota) {
        return NextResponse.json(
          {
            error: "Token ไม่พอสำหรับการแก้ไขครั้งนี้ กรุณาอัปเกรดแพ็กเกจ",
            tokensUsed: tokens.used,
            tokensRemaining: tokens.quota - tokens.used,
          },
          { status: 402 }
        );
      }
    }

    const prompt = buildChatEditPrompt(currentHtml, message, history, resolvedLocale);
    const { html, model, tokensUsed } = await callGeminiWithAutoContinue(prompt, resolvedLocale);

    await updateGeneratedSiteHtml(slug, html);
    const deduct = await deductTokens(slug, tokensUsed);

    const rootHost = getRootHost();
    const siteUrl = `https://${slug}.${rootHost}`;
    const customPathUrl = `https://${rootHost}/${slug}`;
    const previewUrl = `/${slug}`;

    return NextResponse.json({
      ok: true,
      html,
      model,
      tokensUsed,
      tokensRemaining: deduct.remaining,
      tokensQuota: deduct.quota,
      siteUrl,
      customPathUrl,
      previewUrl,
      message: "แก้ไขเว็บเรียบร้อยแล้ว",
    });
  } catch (error) {
    console.error("Chat edit error:", error);

    if (error instanceof GeminiError) {
      return NextResponse.json(
        {
          error: error.message,
          status: error.status,
          model: error.model,
          detail: error.detail,
        },
        { status: error.status || 502 }
      );
    }

    const message = error instanceof Error ? error.message : "เกิดข้อผิดพลาดภายในระบบ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
