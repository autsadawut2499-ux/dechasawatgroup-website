import { buildContinuationPrompt } from "@/lib/generateSitePrompt";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL;

export const GEMINI_MODELS = GEMINI_MODEL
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

export const DEFAULT_GENERATION_CONFIG = {
  temperature: 0.75,
  maxOutputTokens: 8192,
};

interface GeminiPart {
  text?: string;
}

interface GeminiContent {
  parts?: GeminiPart[];
}

interface GeminiCandidate {
  content?: GeminiContent;
  finishReason?: string;
}

interface GeminiUsageMetadata {
  totalTokenCount?: number;
}

interface GeminiResponse {
  candidates?: GeminiCandidate[];
  usageMetadata?: GeminiUsageMetadata;
}

export function extractHtmlFromMarkdown(raw: string) {
  const htmlMatch = raw.match(/```html\s?([\s\S]*?)```/);
  if (htmlMatch?.[1]) return htmlMatch[1].trim();
  const codeMatch = raw.match(/```\s?([\s\S]*?)```/);
  if (codeMatch?.[1]) return codeMatch[1].trim();
  return raw.trim();
}

export class GeminiError extends Error {
  constructor(
    message: string,
    public status: number,
    public model?: string,
    public detail?: string
  ) {
    super(message);
  }
}

export async function callGeminiWithAutoContinue(
  prompt: string,
  locale = "th"
): Promise<{ html: string; model: string; tokensUsed: number }> {
  if (!GEMINI_API_KEY) {
    throw new GeminiError("GEMINI_API_KEY ยังไม่ได้ตั้งค่า", 503);
  }

  let lastError: { status: number; model: string; detail: string } | null = null;

  for (const model of GEMINI_MODELS) {
    let isComplete = false;
    let html = "";
    let tokensUsed = 0;
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
    let currentPrompt = prompt;
    let chunkCount = 0;
    const maxChunks = 4;

    while (!isComplete && chunkCount < maxChunks) {
      chunkCount++;

      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: currentPrompt }] }],
          generationConfig: DEFAULT_GENERATION_CONFIG,
        }),
      });

      if (!res.ok) {
        const err = await res.text();
        console.error("Gemini API error:", { status: res.status, model, detail: err });
        lastError = { status: res.status, model, detail: err };
        break;
      }

      const data = (await res.json()) as GeminiResponse;
      const chunkCode = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      const finishReason = data?.candidates?.[0]?.finishReason;

      html += extractHtmlFromMarkdown(chunkCode);
      tokensUsed += data?.usageMetadata?.totalTokenCount ?? 0;

      if (finishReason === "MAX_TOKENS" || finishReason === "OTHER" || chunkCode.trim().endsWith("...")) {
        currentPrompt = buildContinuationPrompt(chunkCode, locale);
      } else {
        isComplete = true;
      }
    }

    if (isComplete) {
      return { html: html.trim(), model, tokensUsed };
    }
  }

  if (lastError) {
    throw new GeminiError(
      "Gemini API ไม่สามารถสร้างโค้ดให้สมบูรณ์ได้",
      lastError.status,
      lastError.model,
      lastError.detail
    );
  }

  throw new GeminiError("Gemini API ไม่ตอบสนอง", 502);
}
