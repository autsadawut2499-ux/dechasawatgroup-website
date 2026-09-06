"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  BookOpenText,
  CreditCard,
  Download,
  Hash,
  LifeBuoy,
  Loader2,
  ShoppingCart,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { useSiteStore } from "@/store/useSiteStore";
import type { Ebook, EbookFileMeta, EbookLocale } from "@/lib/ebooksApi";
import { EBOOK_LOCALE_LABELS } from "@/lib/ebooksApi";

/** Picks the best uploaded locale from the visitor's browser language. */
function detectEbookLocale(files: EbookFileMeta[]): EbookLocale | null {
  if (files.length === 0) return null;
  const nav = (typeof navigator !== "undefined" ? navigator.language : "").toLowerCase();
  const preferred: EbookLocale = nav.startsWith("th") ? "th" : nav.startsWith("zh") ? "zh" : "en";
  const available = files.map((f) => f.locale);
  return available.includes(preferred) ? preferred : available[0];
}

export function EbookDetailClient({ id }: { id: string }) {
  const router = useRouter();
  const contactEmail = useSiteStore((s) => s.content.contact.email);

  const [ebook, setEbook] = useState<Ebook | null>(null);
  const [files, setFiles] = useState<EbookFileMeta[]>([]);
  const [locale, setLocale] = useState<EbookLocale | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/ebooks/${id}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "โหลด E-Book ไม่สำเร็จ");
        setEbook(data.ebook as Ebook);
        const f = (data.files as EbookFileMeta[]) ?? [];
        setFiles(f);
        setLocale(detectEbookLocale(f));
      })
      .catch((err) => setError(err instanceof Error ? err.message : "โหลด E-Book ไม่สำเร็จ"))
      .finally(() => setLoading(false));
  }, [id]);

  const activeFile = files.find((f) => f.locale === locale) ?? null;
  const perLocale = ebook?.purchase_scope === "per_locale";

  const handleBuy = async () => {
    if (!ebook) return;
    setBuying(true);
    setBuyError(null);

    try {
      const res = await fetch(`/api/ebooks/${ebook.id}/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim() || undefined,
          lang: locale ?? undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "ไม่สามารถสร้างการชำระเงินได้");

      if (data.free) {
        router.push(`/ebook/success?session_id=${data.session_id}&ebook_id=${ebook.id}`);
        return;
      }

      if (data.url) {
        window.location.href = data.url;
        return;
      }

      throw new Error("ไม่สามารถสร้างการชำระเงินได้");
    } catch (err) {
      setBuyError(err instanceof Error ? err.message : "ไม่สามารถสร้างการชำระเงินได้");
      setBuying(false);
    }
  };

  return (
    <>
      <Navbar theme="light" forceSolid />
      <main className="min-h-screen bg-slate-50 px-6 py-32 text-ink">
        <Container className="max-w-5xl">
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
            </div>
          ) : error || !ebook ? (
            <p className="py-16 text-center text-red-500">{error || "ไม่พบ E-Book"}</p>
          ) : (
            <div className="grid gap-10 lg:grid-cols-[320px_1fr]">
              {/* Cover */}
              <div>
                <div className="overflow-hidden rounded-2xl border border-ink/5 bg-slate-100 shadow-soft">
                  <div className="relative aspect-[3/4] w-full">
                    {activeFile?.cover_url || ebook.cover_url ? (
                      // eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs can be any external host
                      <img
                        src={activeFile?.cover_url || ebook.cover_url || ""}
                        alt={ebook.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-3 bg-brand-gradient-soft text-brand-blue">
                        <BookOpen className="h-16 w-16" />
                        <span className="px-6 text-center text-xl font-bold">{ebook.title}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Purchase card */}
                <div className="mt-5 rounded-2xl border border-ink/5 bg-white p-5 shadow-soft">
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-3xl font-extrabold text-ink">
                      {Number(ebook.price) > 0
                        ? `฿${Number(ebook.price).toLocaleString("th-TH")}`
                        : "ฟรี"}
                    </span>
                    {Number(ebook.price) > 0 && <span className="text-sm text-ink-soft">บาท</span>}
                  </div>

                  <div className="mt-4">
                    <label className="mb-1 block text-xs font-medium text-ink-soft">
                      อีเมลสำหรับรับใบเสร็จ (ไม่บังคับ)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                    />
                  </div>

                  {files.length > 0 && (
                    <div className="mt-3">
                      <p className="mb-1.5 text-center text-[11px] font-medium text-ink-faint">
                        {perLocale ? "เลือกภาษาที่ต้องการซื้อ" : "ภาษาที่มีในเล่มนี้"}
                      </p>
                      <div className="flex items-center justify-center gap-1.5">
                        {files.map((f) => (
                          <button
                            key={f.locale}
                            onClick={() => setLocale(f.locale)}
                            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                              locale === f.locale
                                ? "border-brand-blue bg-brand-blue/10 text-brand-blue"
                                : "border-ink/10 bg-white text-ink-soft hover:border-brand-blue/30"
                            }`}
                          >
                            {EBOOK_LOCALE_LABELS[f.locale] ?? f.locale.toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handleBuy}
                    disabled={buying || (!ebook.file_path && files.length === 0)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-gradient py-3 text-sm font-semibold text-white shadow-card transition hover:shadow-card-lg disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {buying ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ShoppingCart className="h-4 w-4" />
                    )}
                    {buying
                      ? "กำลังพาไปชำระเงิน..."
                      : Number(ebook.price) > 0
                        ? `ซื้อหนังสือ / Buy Now${perLocale && locale ? ` (${EBOOK_LOCALE_LABELS[locale]})` : ""}`
                        : "รับหนังสือฟรี"}
                  </button>

                  {!ebook.file_path && files.length === 0 && (
                    <p className="mt-2 text-center text-xs text-amber-600">
                      กำลังเตรียมไฟล์ — เปิดขายเร็ว ๆ นี้
                    </p>
                  )}

                  {buyError && (
                    <p className="mt-2 text-center text-xs text-red-500">{buyError}</p>
                  )}

                  <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-ink-faint">
                    <CreditCard className="h-3.5 w-3.5" />
                    รองรับบัตรเครดิต/เดบิต และ QR PromptPay
                  </p>
                </div>
              </div>

              {/* Details */}
              <div>
                <span className="inline-block rounded-full bg-brand-gradient-soft px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-brand-blue">
                  E-Book
                </span>
                <h1 className="mt-3 text-3xl font-extrabold text-ink sm:text-4xl">{ebook.title}</h1>
                {ebook.author && (
                  <p className="mt-2 text-sm text-ink-soft">
                    ผู้แต่ง: <span className="font-semibold text-ink">{ebook.author}</span>
                  </p>
                )}
                {ebook.tagline && (
                  <p className="mt-4 text-lg leading-relaxed text-ink-soft">{ebook.tagline}</p>
                )}

                {ebook.hashtags?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {ebook.hashtags.map((tag) => (
                      <span
                        key={tag}
                        className="flex items-center gap-1 rounded-full bg-brand-blue/10 px-3 py-1 text-xs font-medium text-brand-blue"
                      >
                        <Hash className="h-3 w-3" />
                        {tag.replace(/^#/, "")}
                      </span>
                    ))}
                  </div>
                )}

                {ebook.description && (
                  <div className="mt-8">
                    <h2 className="text-lg font-bold text-ink">รายละเอียด</h2>
                    <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-soft">
                      {ebook.description}
                    </p>
                  </div>
                )}

                {/* Free sample — per language when available */}
                {(ebook.sample_url || files.some((f) => f.sample_url)) && (
                  <div className="mt-8 rounded-2xl border border-brand-blue/15 bg-brand-gradient-soft/50 p-5">
                    <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                      <BookOpenText className="h-5 w-5 text-brand-blue" />
                      อ่านตัวอย่างฟรี
                    </h2>
                    <p className="mt-1 text-sm text-ink-soft">
                      ลองอ่านเนื้อหาบางส่วน (1 หน้า) ของแต่ละภาษาก่อนตัดสินใจซื้อ
                    </p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      {files
                        .filter((f) => f.sample_url)
                        .map((f) => (
                          <a
                            key={f.locale}
                            href={f.sample_url!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 rounded-xl border border-brand-blue/30 bg-white px-4 py-2 text-sm font-semibold text-brand-blue transition hover:bg-brand-blue/5"
                          >
                            <BookOpenText className="h-4 w-4" />
                            Read Sample · {EBOOK_LOCALE_LABELS[f.locale] ?? f.locale.toUpperCase()}
                          </a>
                        ))}
                      {ebook.sample_url && (
                        <a
                          href={ebook.sample_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 rounded-xl border border-brand-blue/30 bg-white px-4 py-2 text-sm font-semibold text-brand-blue transition hover:bg-brand-blue/5"
                        >
                          <BookOpenText className="h-4 w-4" />
                          Read Sample
                        </a>
                      )}
                      {ebook.sample_url && (
                        <a
                          href={ebook.sample_url}
                          download
                          className="flex items-center gap-2 rounded-xl border border-ink/10 bg-white px-4 py-2 text-sm font-medium text-ink-soft transition hover:text-brand-blue"
                        >
                          <Download className="h-4 w-4" />
                          ดาวน์โหลดตัวอย่าง
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {/* What you get */}
                <div className="mt-8 rounded-2xl border border-ink/5 bg-white p-5 shadow-soft">
                  <h2 className="text-base font-bold text-ink">สิ่งทีคุณจะได้รับ</h2>
                  <ul className="mt-3 space-y-2 text-sm text-ink-soft">
                    <li className="flex items-center gap-2">
                      <BookOpenText className="h-4 w-4 text-brand-blue" />
                      อ่านออนไลน์ได้ทันทีหลังชำระเงิน (Instant Read)
                    </li>
                    <li className="flex items-center gap-2">
                      <Download className="h-4 w-4 text-brand-blue" />
                      ไฟล์สำหรับดาวน์โหลดเก็บไว้อ่านออฟไลน์
                      {files.length > 1
                        ? ` (${files.length} ภาษา: ${files.map((f) => EBOOK_LOCALE_LABELS[f.locale] ?? f.locale).join(" / ")})`
                        : ebook.file_type === "epub"
                          ? " (EPUB)"
                          : " (PDF)"}
                    </li>
                    <li className="flex items-center gap-2">
                      <LifeBuoy className="h-4 w-4 text-brand-blue" />
                      ซัพพอร์ตหลังการขายหากดาวน์โหลดไม่ได้
                    </li>
                  </ul>
                </div>

                <p className="mt-6 text-sm text-ink-faint">
                  มีปัญหาการชำระเงินหรือดาวน์โหลดไม่ได้? ติดต่อเราที่{" "}
                  <a href={`mailto:${contactEmail}`} className="text-brand-blue hover:underline">
                    {contactEmail}
                  </a>
                </p>
              </div>
            </div>
          )}
        </Container>
      </main>
      <Footer theme="light" />
    </>
  );
}
