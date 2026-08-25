"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import {
  Loader2,
  Search,
  X,
  ExternalLink,
  Copy,
  Check,
  Monitor,
  CreditCard,
} from "lucide-react";

type Template = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  thumbnail_url: string | null;
  price: number;
  status: string;
};

const categories = ["ทั้งหมด", "ร้านอาหาร", "บริการ", "อีคอมเมิร์ซ", "พอร์ตโฟลิโอ", "อื่นๆ"];

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("ทั้งหมด");
  const [search, setSearch] = useState("");
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [selected, setSelected] = useState<Template | null>(null);
  const [cloneForm, setCloneForm] = useState({
    business_name: "",
    customer_phone: "",
    slug: "",
  });
  const [cloning, setCloning] = useState(false);
  const [cloneResult, setCloneResult] = useState<{ url: string; preview_url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const router = useRouter();

  const urlSessionId = searchParams.get("session_id");
  const urlTemplateId = searchParams.get("template_id");
  const isCanceled = searchParams.get("canceled") === "1";

  useEffect(() => {
    fetch("/api/templates")
      .then((res) => res.json())
      .then((data) => {
        setTemplates((data.templates as Template[]) ?? []);
      })
      .catch(() => setError("โหลดเทมเพลตไม่สำเร็จ"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!templates.length) return;

    if (isCanceled) {
      setError("การชำระเงินถูกยกเลิก กรุณาลองใหม่อีกครั้ง");
      router.replace("/templates", { scroll: false });
    }

    if (urlSessionId && urlTemplateId) {
      const template = templates.find((t) => t.id === urlTemplateId);
      if (template) {
        openPreview(template).then(() => {
          autoCloneAfterPayment(template, urlSessionId);
        });
      }
    } else if (urlTemplateId) {
      const template = templates.find((t) => t.id === urlTemplateId);
      if (template) {
        openPreview(template);
      }
    }
  }, [urlSessionId, urlTemplateId, isCanceled, templates]);

  const autoCloneAfterPayment = async (template: Template, sessionId: string) => {
    setCloning(true);
    setError(null);
    setCloneResult(null);

    try {
      const res = await fetch(`/api/templates/${template.id}/clone`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "การคัดลอกเทมเพลตล้มเหลว");

      setCloneResult(data);
      router.replace("/templates", { scroll: false });
    } catch (err) {
      setError(err instanceof Error ? err.message : "การคัดลอกเทมเพลตล้มเหลว");
    } finally {
      setCloning(false);
    }
  };

  const filtered = templates.filter((t) => {
    const inCategory = activeCategory === "ทั้งหมด" || t.category === activeCategory;
    const inSearch =
      !search ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.description?.toLowerCase() ?? "").includes(search.toLowerCase());
    return inCategory && inSearch;
  });

  const openPreview = async (template: Template) => {
    try {
      const res = await fetch(`/api/templates/${template.id}`);
      const data = await res.json();
      setPreviewHtml(data.template?.html ?? null);
      setSelected(template);
    } catch {
      setPreviewHtml(null);
      setSelected(template);
    }
  };

  const closePreview = () => {
    setPreviewHtml(null);
    setSelected(null);
    setCloneResult(null);
    setError(null);
    setCloneForm({ business_name: "", customer_phone: "", slug: "" });
  };

  const handleClone = async () => {
    if (!selected) return;
    setCloning(true);
    setError(null);
    setCloneResult(null);

    try {
      if (selected.price > 0) {
        const res = await fetch(`/api/templates/${selected.id}/checkout`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            subdomain: cloneForm.slug,
            business_name: cloneForm.business_name,
            customer_phone: cloneForm.customer_phone,
            default_locale: "th",
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "การสร้างการชำระเงินล้มเหลว");
        if (data.free) {
          // If the template is free but status/price was not in sync, clone directly.
          await cloneFreeTemplate();
          return;
        }
        if (data.url) {
          window.location.href = data.url;
          return;
        }
      } else {
        await cloneFreeTemplate();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "การคัดลอกเทมเพลตล้มเหลว");
    } finally {
      setCloning(false);
    }
  };

  const cloneFreeTemplate = async () => {
    if (!selected) return;
    setCloning(true);
    setError(null);
    setCloneResult(null);

    try {
      const res = await fetch(`/api/templates/${selected.id}/clone`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subdomain: cloneForm.slug,
          business_name: cloneForm.business_name,
          customer_phone: cloneForm.customer_phone,
          default_locale: "th",
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "การคัดลอกเทมเพลตล้มเหลว");

      setCloneResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "การคัดลอกเทมเพลตล้มเหลว");
    } finally {
      setCloning(false);
    }
  };

  return (
    <>
      <Navbar theme="dark" forceSolid />
      <main className="min-h-screen bg-[#050A1C] px-6 py-32 text-white">
        <Container className="max-w-7xl">
          <div className="text-center">
            <h1 className="text-3xl font-extrabold text-white sm:text-4xl">เทมเพลตเว็บไซต์</h1>
            <p className="mx-auto mt-4 max-w-2xl text-white/60">
              เลือกแบบเว็บไซต์สำเร็จรูปทีออกแบบมาแล้ว แล้วปรับแต่งเป้นของคุณได้ทันที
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
                      ? "border-brand-blue-light bg-brand-blue-light/20 text-white"
                      : "border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/[0.08]"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหาเทมเพลต..."
                className="w-full rounded-xl border border-white/10 bg-white/[0.05] py-2.5 pl-10 pr-4 text-white placeholder-white/30 outline-none transition-colors focus:border-brand-blue-light md:w-72"
              />
            </div>
          </div>

          {loading ? (
            <div className="mt-16 flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-brand-blue-light" />
            </div>
          ) : error && !templates.length ? (
            <p className="mt-16 text-center text-red-300">{error}</p>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((t) => (
                <div
                  key={t.id}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] transition-all hover:border-brand-blue-light/30 hover:bg-white/[0.06]"
                >
                  <div className="relative h-44 w-full bg-gradient-to-br from-slate-800 to-slate-900">
                    {t.thumbnail_url ? (
                      <Image
                        src={t.thumbnail_url}
                        alt={t.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-white/30">
                        <Monitor className="h-10 w-10" />
                      </div>
                    )}
                    <div className="absolute left-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-xs text-white/90">
                      {t.category || "ทั่วไป"}
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="font-semibold text-white">{t.title}</h3>
                    {t.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-white/60">{t.description}</p>
                    )}
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-lg font-bold text-brand-blue-light">
                        {t.price > 0 ? `฿${t.price}` : "ฟรี"}
                      </span>
                      <Button size="sm" onClick={() => openPreview(t)}>
                        <ExternalLink className="h-4 w-4" />
                        ดูตัวอย่าง
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Container>
      </main>
      <Footer theme="dark" />

      {/* Preview & Clone Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-[#0B1221] shadow-2xl">
            <button
              onClick={closePreview}
              className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-2 text-white/70 transition-colors hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid max-h-[90vh] lg:grid-cols-3">
              <div className="h-[50vh] bg-[#050A1C] p-4 lg:col-span-2 lg:h-[90vh]">
                {previewHtml ? (
                  <iframe
                    title={selected.title}
                    srcDoc={previewHtml}
                    className="h-full w-full rounded-2xl"
                    sandbox="allow-scripts allow-same-origin"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-white/40">
                    กำลังโหลดตัวอย่าง...
                  </div>
                )}
              </div>

              <div className="border-t border-white/10 p-6 lg:border-t-0 lg:border-l lg:p-8">
                <h2 className="text-2xl font-bold text-white">{selected.title}</h2>
                {selected.description && (
                  <p className="mt-2 text-white/60">{selected.description}</p>
                )}

                {cloneResult ? (
                  <div className="mt-6 space-y-4">
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-200">
                      <Check className="mb-2 h-5 w-5" />
                      สร้างเว็บไซต์จากเทมเพลตสำเร็จแล้ว
                    </div>
                    <a
                      href={cloneResult.preview_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full rounded-xl bg-brand-gradient py-3 text-center font-semibold text-white"
                    >
                      ดู Preview
                    </a>
                  </div>
                ) : (
                  <div className="mt-6 space-y-4">
                    <div>
                      <label className="mb-1 block text-sm text-white/80">ชื่อแบรนด์ / ธุรกิจ</label>
                      <input
                        value={cloneForm.business_name}
                        onChange={(e) => setCloneForm({ ...cloneForm, business_name: e.target.value })}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-white outline-none focus:border-brand-blue-light"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm text-white/80">เบอร์โทร (ใช้เป้นรหัสผ่านแอดมิน)</label>
                      <input
                        value={cloneForm.customer_phone}
                        onChange={(e) => setCloneForm({ ...cloneForm, customer_phone: e.target.value })}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-white outline-none focus:border-brand-blue-light"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm text-white/80">URL ที่ต้องการ (skynine.com/...)</label>
                      <div className="flex overflow-hidden rounded-xl border border-white/10 bg-white/[0.05]">
                        <span className="shrink-0 px-4 py-3 text-sm text-white/60">skynine.com/</span>
                        <input
                          value={cloneForm.slug}
                          onChange={(e) => setCloneForm({ ...cloneForm, slug: e.target.value })}
                          placeholder="mybrand"
                          className="w-full bg-transparent px-4 py-3 text-white placeholder-white/30 outline-none"
                        />
                      </div>
                    </div>

                    <Button
                      onClick={handleClone}
                      disabled={cloning}
                      size="lg"
                      className="w-full"
                    >
                      {cloning ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : selected.price > 0 ? (
                        <CreditCard className="h-5 w-5" />
                      ) : (
                        <Copy className="h-5 w-5" />
                      )}
                      {selected.price > 0 ? `ชำระเงินและใช้เทมเพลต (฿${selected.price})` : "ใช้เทมเพลตนี้"}
                    </Button>

                    {error && <p className="text-sm text-red-300">{error}</p>}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
