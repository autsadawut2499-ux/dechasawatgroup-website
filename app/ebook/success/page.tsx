"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BookOpenText,
  CheckCircle2,
  Download,
  LifeBuoy,
  Loader2,
  XCircle,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { useSiteStore } from "@/store/useSiteStore";
import type { EbookFileMeta } from "@/lib/ebooksApi";
import { EBOOK_LOCALE_LABELS } from "@/lib/ebooksApi";

type VerifyState =
  | { status: "checking" }
  | { status: "pending" }
  | { status: "paid"; ebook_id: string }
  | { status: "error"; message: string };

const POLL_INTERVAL_MS = 3000;
const POLL_TIMEOUT_MS = 5 * 60 * 1000; // PromptPay can take a moment to settle.

function EbookSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const ebookId = searchParams.get("ebook_id") || "";
  const contactEmail = useSiteStore((s) => s.content.contact.email);

  const [state, setState] = useState<VerifyState>({ status: "checking" });
  const [files, setFiles] = useState<EbookFileMeta[]>([]);
  const [purchasedLocale, setPurchasedLocale] = useState<string | null>(null);
  const [scope, setScope] = useState<string>("all");
  const startedAt = useRef(Date.now());

  useEffect(() => {
    if (!sessionId) {
      setState({ status: "error", message: "ไม่พบ session_id" });
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    const poll = async () => {
      try {
        const res = await fetch("/api/ebooks/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: sessionId, ebook_id: ebookId || undefined }),
        });
        const data = await res.json();

        if (cancelled) return;

        if (res.ok && data.status === "paid") {
          const paidEbookId = data.ebook_id || ebookId;
          setState({ status: "paid", ebook_id: paidEbookId });
          setPurchasedLocale(data.locale ?? null);
          // Load which language files are available for this book.
          fetch(`/api/ebooks/${paidEbookId}`)
            .then((r) => r.json())
            .then((d) => {
              setFiles((d.files as EbookFileMeta[]) ?? []);
              setScope(d.ebook?.purchase_scope === "per_locale" ? "per_locale" : "all");
            })
            .catch(() => {});
          return;
        }
        if (!res.ok && data.status !== "pending") {
          setState({ status: "error", message: data.error || "ยืนยันการชำระเงินไม่สำเร็จ" });
          return;
        }
      } catch {
        // Network hiccup — keep polling until timeout.
      }

      if (Date.now() - startedAt.current > POLL_TIMEOUT_MS) {
        setState({
          status: "error",
          message: "ยังไม่ได้รับการยืนยันการชำระเงิน กรุณาติดต่อทีมงานพร้อมหลักฐานการชำระ",
        });
        return;
      }

      setState({ status: "pending" });
      timer = setTimeout(poll, POLL_INTERVAL_MS);
    };

    poll();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [sessionId, ebookId]);

  const fileBase = (ebookIdForFile: string) =>
    `/api/ebooks/${ebookIdForFile}/file?session_id=${encodeURIComponent(sessionId)}`;

  // Per-locale purchases only expose the language that was paid for.
  const visibleFiles =
    scope === "per_locale" && purchasedLocale
      ? files.filter((f) => f.locale === purchasedLocale)
      : files;

  return (
    <>
      <Navbar theme="light" forceSolid />
      <main className="min-h-screen bg-slate-50 px-6 py-32 text-ink">
        <Container className="max-w-2xl">
          <div className="rounded-3xl border border-ink/5 bg-white p-8 text-center shadow-soft sm:p-12">
            {state.status === "checking" || state.status === "pending" ? (
              <>
                <Loader2 className="mx-auto h-12 w-12 animate-spin text-brand-blue" />
                <h1 className="mt-6 text-2xl font-bold text-ink">
                  {state.status === "pending"
                    ? "กำลังรอการยืนยันการชำระเงิน"
                    : "กำลังตรวจสอบการชำระเงิน"}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                  สำหรับการชำระผ่าน PromptPay อาจใช้เวลาสักครู่หลังสแกน QR —
                  หน้านี้จะอัปเดตอัตโนมัติเมื่อชำระสำเร็จ
                </p>
              </>
            ) : state.status === "paid" ? (
              <>
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                  <CheckCircle2 className="h-9 w-9" />
                </span>
                <h1 className="mt-6 text-2xl font-bold text-ink sm:text-3xl">
                  ชำระเงินสำเร็จ ขอบคุณครับ!
                </h1>
                <p className="mt-3 text-sm text-ink-soft">
                  คำสั่งซื้อของคุณได้รับการยืนยันแล้ว ปลดล็อกสิทธิ์อ่านเรียบร้อย —
                  เลือกอ่านออนไลน์หรือดาวน์โหลดไฟล์ไว้ในเครื่องได้ทันที
                </p>

                {visibleFiles.length > 1 ? (
                  <div className="mt-8 space-y-3 text-left">
                    <p className="text-center text-sm font-semibold text-ink">
                      เลือกภาษาที่ต้องการ
                    </p>
                    {visibleFiles.map((f) => {
                      const label = EBOOK_LOCALE_LABELS[f.locale] ?? f.locale.toUpperCase();
                      return (
                        <div
                          key={f.locale}
                          className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 px-4 py-3"
                        >
                          <span className="text-sm font-medium text-ink">
                            {label}{" "}
                            <span className="text-xs text-ink-faint">
                              ({f.file_type.toUpperCase()})
                            </span>
                          </span>
                          <span className="flex gap-2">
                            <a
                              href={`${fileBase(state.ebook_id)}&mode=inline&lang=${f.locale}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1.5 rounded-lg bg-brand-gradient px-3.5 py-2 text-xs font-semibold text-white shadow-card transition hover:shadow-card-lg"
                            >
                              <BookOpenText className="h-4 w-4" />
                              อ่านออนไลน์
                            </a>
                            <a
                              href={`${fileBase(state.ebook_id)}&mode=download&lang=${f.locale}`}
                              className="flex items-center gap-1.5 rounded-lg border border-brand-blue/30 bg-white px-3.5 py-2 text-xs font-semibold text-brand-blue transition hover:bg-brand-blue/5"
                            >
                              <Download className="h-4 w-4" />
                              ดาวน์โหลด
                            </a>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    <a
                      href={`${fileBase(state.ebook_id)}&mode=inline${visibleFiles[0] ? `&lang=${visibleFiles[0].locale}` : ""}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-5 py-3.5 text-sm font-semibold text-white shadow-card transition hover:shadow-card-lg"
                    >
                      <BookOpenText className="h-5 w-5" />
                      อ่านออนไลน์ทันที
                    </a>
                    <a
                      href={`${fileBase(state.ebook_id)}&mode=download${visibleFiles[0] ? `&lang=${visibleFiles[0].locale}` : ""}`}
                      className="flex items-center justify-center gap-2 rounded-xl border border-brand-blue/30 bg-white px-5 py-3.5 text-sm font-semibold text-brand-blue transition hover:bg-brand-blue/5"
                    >
                      <Download className="h-5 w-5" />
                      ดาวน์โหลดไฟล์
                    </a>
                  </div>
                )}

                <a
                  href={`/ebook/open/${state.ebook_id}?session_id=${encodeURIComponent(sessionId)}`}
                  className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-ink/10 bg-surface-off px-5 py-3 text-sm font-semibold text-ink transition hover:border-brand-blue/40 hover:text-brand-blue"
                >
                  <BookOpenText className="h-4 w-4" />
                  เปิดหน้าอ่าน E-Book (Reader Screen)
                </a>

                <p className="mt-6 text-xs leading-relaxed text-ink-faint">
                  ลิงก์ไฟล์มีอายุ 10 นาที — หากหมดอายุให้กลับมาที่หน้านี้แล้วกดใหม่อีกครั้ง
                  เก็บ URL หน้านี้ไว้เพื่อเข้าถึงซ้ำได้ภายหลัง
                </p>
              </>
            ) : (
              <>
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 text-red-500">
                  <XCircle className="h-9 w-9" />
                </span>
                <h1 className="mt-6 text-2xl font-bold text-ink">ยืนยันการชำระเงินไม่สำเร็จ</h1>
                <p className="mt-3 text-sm text-ink-soft">{state.message}</p>
              </>
            )}

            <div className="mt-8 flex items-center justify-center gap-2 border-t border-ink/5 pt-6 text-sm text-ink-soft">
              <LifeBuoy className="h-4 w-4 text-brand-blue" />
              ต้องการความช่วยเหลือ?{" "}
              <a href={`mailto:${contactEmail}`} className="text-brand-blue hover:underline">
                {contactEmail}
              </a>
            </div>
          </div>
        </Container>
      </main>
      <Footer theme="light" />
    </>
  );
}

export default function EbookSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
        </div>
      }
    >
      <EbookSuccessContent />
    </Suspense>
  );
}
