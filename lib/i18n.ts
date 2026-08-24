import { NextRequest } from "next/server";

export const DEFAULT_LOCALE = "th" as const;
export const SUPPORTED_LOCALES = ["th", "en"] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export function isSupportedLocale(value: string): value is SupportedLocale {
  return SUPPORTED_LOCALES.includes(value as SupportedLocale);
}

function parseAcceptLanguage(header: string | null): SupportedLocale {
  if (!header) return DEFAULT_LOCALE;

  const locales = header
    .split(",")
    .map((part) => {
      const [lang, q = "1"] = part.trim().split(";q=");
      return { lang: lang?.trim() ?? "", q: parseFloat(q) || 1 };
    })
    .sort((a, b) => b.q - a.q);

  for (const { lang } of locales) {
    const short = lang.split("-")[0].toLowerCase();
    if (isSupportedLocale(short)) return short;
  }

  return DEFAULT_LOCALE;
}

export function determineLocale(request: NextRequest): SupportedLocale {
  const query = request.nextUrl.searchParams.get("lang");
  if (query && isSupportedLocale(query)) return query;

  const header = request.headers.get("accept-language");
  return parseAcceptLanguage(header);
}
