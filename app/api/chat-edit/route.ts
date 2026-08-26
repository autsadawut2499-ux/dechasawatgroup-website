import { NextRequest, NextResponse } from "next/server";
import { addSiteTokensUsed, getGeneratedSite, getSiteTokens, updateGeneratedSiteHtml } from "@/lib/generatedSitesApi";
import { isSupportedLocale } from "@/lib/i18n";
import { buildChatEditPrompt, type ChatMessage } from "@/lib/chatEditPrompt";
import { callGeminiWithAutoContinue, GeminiError } from "@/lib/gemini";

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
    const body = await request.json();
    const { slug, message, history = [], locale = "th" } = body || {};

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
    if (tokens?.quota != null && tokens.used >= tokens.quota) {
      return NextResponse.json(
        {
          error: "Token หมดแล้ว กรุณาอัปเกรดแพ็กเกจ",
          tokensUsed: tokens.used,
          tokensRemaining: 0,
        },
        { status: 402 }
      );
    }

    const prompt = buildChatEditPrompt(currentHtml, message, history as ChatMessage[], resolvedLocale);
    const { html, model, tokensUsed } = await callGeminiWithAutoContinue(prompt, resolvedLocale);

    await updateGeneratedSiteHtml(slug, html);
    await addSiteTokensUsed(slug, tokensUsed);

    const after = await getSiteTokens(slug);
    const tokensRemaining =
      after?.quota != null ? after.quota - (after.used || 0) : null;

    const rootHost = getRootHost();
    const siteUrl = `https://${slug}.${rootHost}`;
    const customPathUrl = `https://${rootHost}/${slug}`;
    const previewUrl = `/${slug}`;

    return NextResponse.json({
      ok: true,
      html,
      model,
      tokensUsed,
      tokensRemaining,
      siteUrl,
      customPathUrl,
      previewUrl,
      message: "แก้ไขเว็บเรียบร้อยแล้ว",
    });
  } catch (error: any) {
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

    return NextResponse.json(
      { error: error.message || "เกิดข้อผิดพลาดภายในระบบ" },
      { status: 500 }
    );
  }
}
