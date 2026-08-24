"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { type SupportedLocale, DEFAULT_LOCALE } from "./types";
import { en } from "./messages/en";
import { th } from "./messages/th";

const MESSAGES = { th, en } as const;
type Messages = typeof en | typeof th;

const COOKIE_NAME = "NEXT_LOCALE";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

interface I18nContextValue {
  locale: SupportedLocale;
  messages: Messages;
  setLocale: (locale: SupportedLocale) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function getByPath(obj: unknown, path: string): string | undefined {
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current && typeof current === "object" && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof current === "string" ? current : undefined;
}

function getCookieLocale(): SupportedLocale | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_NAME}=([^;]*)`));
  const value = match?.[1];
  return value === "en" || value === "th" ? value : null;
}

function setCookieLocale(locale: SupportedLocale) {
  if (typeof document === "undefined") return;
  document.cookie = `${COOKIE_NAME}=${locale}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
}

export function I18nProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
}: {
  children: ReactNode;
  initialLocale?: SupportedLocale;
}) {
  const [locale, setLocaleState] = useState<SupportedLocale>(initialLocale);

  useEffect(() => {
    const cookie = getCookieLocale();
    if (cookie && cookie !== locale) {
      setLocaleState(cookie);
    }
  }, []);

  const messages = MESSAGES[locale];

  const t = useMemo(() => {
    return (key: string) => {
      const value = getByPath(messages, key);
      return value ?? key;
    };
  }, [messages]);

  const setLocale = (next: SupportedLocale) => {
    if (next === locale) return;
    setCookieLocale(next);
    setLocaleState(next);
  };

  const value = useMemo(() => ({ locale, messages, setLocale, t }), [locale, messages, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within <I18nProvider>");
  }
  return context;
}
