"use client";

import { useEffect, useState } from "react";
import { Loader2, Search, X, ExternalLink, Monitor, MessageCircle } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";
import { useSiteStore } from "@/store/useSiteStore";

type Template = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  thumbnail_url: string | null;
  status: string;
};

const categories = ["ทั้งหมด", "ร้านอาหาร", "บริการ", "อีคอมเมิร์ซ", "พอร์ตโฟลิโอ", "อื่นๆ"];

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("ทั้งหมด");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Template | null>(null);
  const [error, setError] = useState<string | null>(null);
  const lineUrl = useSiteStore((state) => state.content.floatingContact.lineUrl);

  useEffect(() => {
    fetch("/api/templates")
      .then((res) => res.json())
      .then((data) => {
        setTemplates((data.templates as Template[]) ?? []);
      })
      .catch(() => setError("โหลดเทมเพลตไม่สำเร็จ"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = templates.filter((t) => {
    const inCategory = activeCategory === "ทั้งหมด" || t.category === activeCategory;
    const inSearch =
      !search ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.description?.toLowerCase() ?? "").includes(search.toLowerCase());
    return inCategory && inSearch;
  });

  const closePreview = () => setSelected(null);

  return (
    <>
      <Navbar theme="light" forceSolid />
      <main className="min-h-screen bg-slate-50 px-6 py-32 text-ink">
        <Container className="max-w-7xl">
          <div className="text-center">
            <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">เทมเพลตเว็บไซต์</h1>
            <p className="mx-auto mt-4 max-w-2xl text-ink-soft">
              เลือกแบบเว็บไซต์สำเร็จรูปทีออกแบบมาแล้ว
            </p>
          </div>

          <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-medium transition-all",
                    activeCategory === cat
                      ? "border-brand-blue bg-brand-blue/10 text-brand-blue"
                      : "border-ink/10 bg-white text-ink-soft hover:border-brand-blue/30 hover:text-brand-blue"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหาเทมเพลต..."
                className="w-full rounded-xl border border-ink/10 bg-white py-2.5 pl-10 pr-4 text-ink placeholder-ink-faint outline-none transition-colors focus:border-brand-blue md:w-72"
              />
            </div>
          </div>

          {loading ? (
            <div className="mt-16 flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
            </div>
          ) : error && !templates.length ? (
            <p className="mt-16 text-center text-red-500">{error}</p>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((t) => (
                <div
                  key={t.id}
                  className="group overflow-hidden rounded-2xl border border-ink/5 bg-white p-0 shadow-soft transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.03] hover:border-brand-blue/20 hover:shadow-card active:scale-[0.98]"
                >
                  <div className="relative h-56 w-full overflow-hidden bg-slate-100">
                    {t.thumbnail_url ? (
                      <img
                        src={t.thumbnail_url}
                        alt={t.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-ink-faint">
                        <Monitor className="h-10 w-10" />
                      </div>
                    )}
                    <div className="absolute left-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-xs text-white/90">
                      {t.category || "ทั่วไป"}
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="font-semibold text-ink">{t.title}</h3>
                    {t.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{t.description}</p>
                    )}
                    <div className="mt-4 flex items-center justify-end">
                      <button
                        onClick={() => setSelected(t)}
                        className="flex items-center gap-1 rounded-xl bg-brand-gradient px-4 py-2 text-sm font-semibold text-white shadow-card"
                      >
                        <ExternalLink className="h-4 w-4" />
                        ดูตัวอย่าง
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Container>
      </main>
      <Footer theme="light" />

      {/* Preview Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-ink/10 bg-white p-6 shadow-glow lg:p-8">
            <button
              onClick={closePreview}
              className="absolute right-4 top-4 z-10 rounded-full bg-ink/5 p-2 text-ink-soft transition-colors hover:bg-ink/10"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="mb-4 text-2xl font-bold text-ink">{selected.title}</h2>

            {selected.description && (
              <p className="mb-6 text-ink-soft">{selected.description}</p>
            )}

            <div className="relative w-full overflow-hidden rounded-2xl border border-ink/10 bg-slate-50" style={{ aspectRatio: "16/9" }}>
              {selected.thumbnail_url ? (
                <img
                  src={selected.thumbnail_url}
                  alt={selected.title}
                  className="h-full w-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                <div className="flex h-full items-center justify-center text-ink-faint">
                  <Monitor className="h-16 w-16" />
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between gap-4">
              <a
                href={lineUrl || "#"}
                target={lineUrl ? "_blank" : undefined}
                rel={lineUrl ? "noopener noreferrer" : undefined}
                onClick={(e) => {
                  if (!lineUrl) e.preventDefault();
                }}
                className={cn(
                  "flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition",
                  lineUrl
                    ? "bg-[#06C755] hover:bg-[#05a84a]"
                    : "cursor-not-allowed bg-ink/20 text-white/60"
                )}
              >
                <MessageCircle className="h-4 w-4" />
                {lineUrl ? "ติดต่อแอดมิน / ติดต่อผู้สร้าง" : "ยังไม่มีลิงก์ LINE"}
              </a>
              <button
                onClick={closePreview}
                className="rounded-xl border border-ink/10 bg-surface-off px-5 py-2.5 text-sm font-medium text-ink transition hover:bg-ink/5"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
