"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Loader2, ShoppingCart, Tag } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Ebook } from "@/lib/ebooksApi";

export function EbookListClient() {
  const router = useRouter();
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/ebooks")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "โหลด E-Book ไม่สำเร็จ");
        const list = (data.ebooks as Ebook[]) ?? [];
        // Single-title store: skip the catalog grid and land on the book
        // (cover + free sample + buy) immediately.
        if (list.length === 1) {
          router.replace(`/ebook/${list[0].id}`);
          return;
        }
        setEbooks(list);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "โหลด E-Book ไม่สำเร็จ"))
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <>
      <Navbar theme="light" forceSolid />
      <main className="min-h-screen bg-slate-50 px-6 py-32 text-ink">
        <Container className="max-w-7xl">
          <SectionHeading
            eyebrow="E-Book Library"
            title="E-BOOK"
            subtitle="รวม E-Book และสื่อความรู้ด้านเว็บไซต์ แพลตฟอร์มออนไลน์ และดิจิทัล เพื่อช่วยให้ธุรกิจของคุณเติบโต"
          />

          {loading ? (
            <div className="mt-16 flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
            </div>
          ) : error ? (
            <p className="mt-16 text-center text-red-500">{error}</p>
          ) : ebooks.length === 0 ? (
            <div className="mt-16 flex justify-center">
              <div className="w-full max-w-xl rounded-2xl border border-ink/5 bg-white p-10 text-center shadow-soft">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-card">
                  <BookOpen className="h-8 w-8" />
                </span>
                <h2 className="mt-6 text-xl font-bold text-ink">กำลังอยู่ระหว่างเตรียมเนื้อหา</h2>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                  เรากำลังรวบรวม E-Book และสื่อความรู้ดี ๆ สำหรับคุณ โปรดกลับมาใหม่เร็ว ๆ นี้
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {ebooks.map((book) => (
                <Link
                  key={book.id}
                  href={`/ebook/${book.id}`}
                  className="group overflow-hidden rounded-2xl border border-ink/5 bg-white shadow-soft transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.02] hover:border-brand-blue/20 hover:shadow-card"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-slate-100">
                    {book.cover_url ? (
                      // eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs can be any external host
                      <img
                        src={book.cover_url}
                        alt={book.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-3 bg-brand-gradient-soft text-brand-blue">
                        <BookOpen className="h-14 w-14" />
                        <span className="px-4 text-center text-lg font-bold">{book.title}</span>
                      </div>
                    )}
                    <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-brand-gradient px-3 py-1 text-sm font-bold text-white shadow-card">
                      <Tag className="h-3.5 w-3.5" />
                      {Number(book.price) > 0 ? `฿${Number(book.price).toLocaleString("th-TH")}` : "ฟรี"}
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="font-semibold text-ink">{book.title}</h3>
                    {book.author && (
                      <p className="mt-0.5 text-xs text-ink-faint">โดย {book.author}</p>
                    )}
                    {book.tagline && (
                      <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{book.tagline}</p>
                    )}
                    <div className="mt-4 flex items-center justify-end">
                      <span className="flex items-center gap-1 rounded-xl bg-brand-gradient px-4 py-2 text-sm font-semibold text-white shadow-card">
                        <ShoppingCart className="h-4 w-4" />
                        {Number(book.price) > 0 ? "ดูรายละเอียด / ซื้อ" : "อ่านฟรี"}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Container>
      </main>
      <Footer theme="light" />
    </>
  );
}
