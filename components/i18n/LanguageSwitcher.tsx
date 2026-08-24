"use client";

import { useI18n } from "@/lib/i18n/useI18n";
import { cn } from "@/lib/utils";
import { Globe } from "lucide-react";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div className={cn("relative flex items-center gap-1.5", className)}>
      <Globe className="h-4 w-4 opacity-70" />
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value as "th" | "en")}
        aria-label={t("common.language")}
        className="cursor-pointer appearance-none rounded-md border border-current/20 bg-transparent py-1 pl-1.5 pr-5 text-sm font-medium outline-none transition hover:bg-white/5 focus:ring-2 focus:ring-brand-blue-light/30"
      >
        <option value="th" className="bg-surface text-ink">
          {t("common.thai")}
        </option>
        <option value="en" className="bg-surface text-ink">
          {t("common.english")}
        </option>
      </select>
    </div>
  );
}
