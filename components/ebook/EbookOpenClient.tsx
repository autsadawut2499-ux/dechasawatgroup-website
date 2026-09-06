"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { BookOpen, BookOpenText, Download, Loader2 } from "lucide-react";
import type { Ebook, EbookFileMeta, EbookLocale } from "@/lib/ebooksApi";
import { EBOOK_LOCALE_LABELS } from "@/lib/ebooksApi";

/** Picks the best uploaded locale from the visitor's browser language. */
function detectEbookLocale(files: EbookFileMeta[]): EbookLocale {
  const nav = (typeof navigator !== "undefined" ? navigator.language : "").toLowerCase();
  const preferred: EbookLocale = nav.startsWith("th") ? "th" : nav.startsWith("zh") ? "zh" : "en";
  const available = files.map((f) => f.locale);
  return available.includes(preferred) ? preferred : available[0];
}

/**
 * E-reader entry screen: the book cover sits dead-center on a dark,
 * atmospheric backdrop. Purchased readers open/download the file from here;
 * everyone else is routed to the detail/purchase page.
 */
export function EbookOpenClient({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";

  const [ebook, setEbook] = useState<Ebook | null>(null);
  const [files, setFiles] = useState<EbookFileMeta[]>([]);
  const [purchasedLocale, setPurchasedLocale] = useState<string | null>(null);
  const [locale, setLocale] = useState<EbookLocale | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/ebooks/${id}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "โหลด E-Book ไม่สำเร็จ");
        setEbook(data.ebook as Ebook);
        const f = (data.files as EbookFileMeta[]) ?? [];
        setFiles(f);
        if (f.length > 0) setLocale(detectEbookLocale(f));
      })
      .catch((err) => setError(err instanceof Error ? err.message : "โหลด E-Book ไม่สำเร็จ"))
      .finally(() => setLoading(false));

    // Ask which locale this session paid for (per-language purchases).
    if (sessionId) {
      fetch("/api/ebooks/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId, ebook_id: id }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d?.locale) setPurchasedLocale(d.locale);
        })
        .catch(() => {});
    }
  }, [id, sessionId]);

  // Keep the selected locale inside what this session is allowed to read —
  // per-language purchases narrow the picker once verify answers.
  useEffect(() => {
    if (!sessionId || !purchasedLocale) return;
    const allowed = files.filter((f) => f.locale === purchasedLocale);
    if (allowed.length > 0 && !allowed.some((f) => f.locale === locale)) {
      setLocale(allowed[0].locale);
    }
  }, [sessionId, purchasedLocale, files, locale]);

  const fileUrl = (mode: "inline" | "download") =>
    `/api/ebooks/${id}/file?session_id=${encodeURIComponent(sessionId)}&mode=${mode}${locale ? `&lang=${locale}` : ""}`;

  // Per-language purchases only expose the locale that was paid for.
  const visibleFiles =
    sessionId && purchasedLocale
      ? files.filter((f) => f.locale === purchasedLocale)
      : files;

  const activeFile = visibleFiles.find((f) => f.locale === locale) ?? null;
  const coverUrl = activeFile?.cover_url || ebook?.cover_url || null;
  const sampleUrl = activeFile?.sample_url || null;

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0a0f1e] px-6 text-white">
      {/* Atmospheric background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-blue/20 blur-[140px]" />
        <div className="absolute -left-24 top-16 h-64 w-64 rounded-full bg-brand-blue-light/10 blur-[100px]" />
        <div className="absolute -right-24 bottom-16 h-64 w-64 rounded-full bg-indigo-500/10 blur-[100px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(4,8,20,0.7)_80%)]" />
      </div>

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center">
        {loading ? (
          <Loader2 className="h-8 w-8 animate-spin text-brand-blue-light" />
        ) : error || !ebook ? (
          <p className="text-center text-sm text-white/60">{error || "ไม่พบ E-Book"}</p>
        ) : (
          <>
            {/* Book — dead center, the focal point */}
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div className="relative aspect-[3/4] w-56 overflow-hidden rounded-2xl shadow-[0_30px_80px_-20px_rgba(59,110,246,0.45),0_20px_40px_-20px_rgba(0,0,0,0.8)] ring-1 ring-white/10 sm:w-64">
                {coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- admin-provided cover URL
                  <img
                    src={coverUrl}
                    alt={ebook.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-brand-blue to-indigo-700">
                    <BookOpen className="h-16 w-16 text-white/80" />
                    <span className="px-6 text-center text-xl font-extrabold leading-snug">
                      {ebook.title}
                    </span>
                    {ebook.author && (
                      <span className="text-xs font-medium text-white/60">by {ebook.author}</span>
                    )}
                  </div>
                )}
              </div>
              {/* Floor reflection */}
              <div className="mx-auto mt-3 h-6 w-40 rounded-[50%] bg-brand-blue/30 blur-xl" />
            </motion.div>

            {/* Title block */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.5 }}
              className="mt-8 text-center"
            >
              <h1 className="text-2xl font-extrabold tracking-tight">{ebook.title}</h1>
              {ebook.author && (
                <p className="mt-1 text-sm text-white/50">โดย {ebook.author}</p>
              )}
              {ebook.tagline && (
                <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-white/60">
                  {ebook.tagline}
                </p>
              )}
            </motion.div>

            {/* Language picker (when multiple editions exist) */}
            {visibleFiles.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-6 flex gap-2"
              >
                {visibleFiles.map((f) => (
                  <button
                    key={f.locale}
                    onClick={() => setLocale(f.locale)}
                    className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${
                      locale === f.locale
                        ? "border-brand-blue-light bg-brand-blue/30 text-white"
                        : "border-white/15 bg-white/5 text-white/60 hover:border-white/30 hover:text-white"
                    }`}
                  >
                    {EBOOK_LOCALE_LABELS[f.locale] ?? f.locale.toUpperCase()}
                  </button>
                ))}
              </motion.div>
            )}

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="mt-8 flex w-full flex-col gap-3"
            >
              {sessionId ? (
                <>
                  <a
                    href={fileUrl("inline")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-2xl bg-brand-gradient px-6 py-4 text-base font-bold text-white shadow-[0_10px_40px_-10px_rgba(59,110,246,0.7)] transition-all duration-300 hover:shadow-[0_15px_50px_-10px_rgba(59,110,246,0.9)] active:scale-[0.98]"
                  >
                    <BookOpenText className="h-5 w-5" />
                    เปิดอ่าน E-Book
                  </a>
                  <a
                    href={fileUrl("download")}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white/80 backdrop-blur transition hover:border-white/30 hover:text-white"
                  >
                    <Download className="h-4 w-4" />
                    ดาวน์โหลดไฟล์
                  </a>
                </>
              ) : (
                <>
                  {sampleUrl && (
                    <a
                      href={sampleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-2xl border border-brand-blue-light/40 bg-brand-blue/20 px-6 py-4 text-base font-bold text-white transition hover:bg-brand-blue/30"
                    >
                      <BookOpenText className="h-5 w-5" />
                      อ่านตัวอย่างฟรี (1 หน้า)
                    </a>
                  )}
                  <a
                    href={`/ebook/${id}`}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-brand-gradient px-6 py-4 text-base font-bold text-white shadow-[0_10px_40px_-10px_rgba(59,110,246,0.7)] transition-all duration-300 hover:shadow-[0_15px_50px_-10px_rgba(59,110,246,0.9)] active:scale-[0.98]"
                  >
                    <BookOpenText className="h-5 w-5" />
                    ดูรายละเอียด / ซื้อ E-Book
                  </a>
                </>
              )}
            </motion.div>
          </>
        )}
      </div>
    </main>
  );
}
