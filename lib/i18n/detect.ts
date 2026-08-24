import { cookies, headers } from "next/headers";
import {
  DEFAULT_LOCALE,
  type SupportedLocale,
  isSupportedLocale,
} from "./types";

function parseAcceptLanguage(header: string | null): SupportedLocale {
  if (!header) return DEFAULT_LOCALE;

  const locales = header
    .split(",")
    .map((part) => {
      const [lang, q = "1"] = part.trim().split(";q=");
      return { lang: lang?.trim().toLowerCase() ?? "", q: parseFloat(q) || 1 };
    })
    .sort((a, b) => b.q - a.q);

  for (const { lang } of locales) {
    const short = lang.split("-")[0];
    if (isSupportedLocale(short)) return short;
  }

  return DEFAULT_LOCALE;
}

export function detectLocale(): SupportedLocale {
  const cookie = cookies().get("NEXT_LOCALE")?.value;
  if (cookie && isSupportedLocale(cookie)) return cookie;

  const acceptLang = headers().get("accept-language");
  return parseAcceptLanguage(acceptLang);
}
