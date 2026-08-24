"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Globe, Loader2, Monitor, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export default function EditorPage() {
  const [form, setForm] = useState({
    business_name: "",
    business_type: "",
    color_theme: "",
    user_custom_notes: "",
    slug: "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ subdomain: string; url: string; custom_url: string; preview_url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/generate-site", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "เกิดข้อผิดพลาด");
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar theme="dark" forceSolid />
      <main className="min-h-screen bg-[#050A1C] px-6 py-32">
        <Container className="max-w-2xl">
          <div className="text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm">
              <Sparkles className="h-4 w-4 text-brand-blue-light" />
              AI Web Generator
            </div>
            <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
              สร้างเว็บไซต์ด้วย AI
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-white/60">
              กรอกข้อมูลธุรกิจของคุณ ระบบจะสร้างเว็บไซต์แบบ Single-file HTML พร้อมใช้งานทันที พร้อม Subdomain ของคุณเอง
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-12 rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-[0_0_60px_-20px_rgba(59,110,246,0.25)] backdrop-blur-xl sm:p-10"
          >
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-white/90">ชื่อแบรนด์ / ธุรกิจ</label>
                <input
                  required
                  value={form.business_name}
                  onChange={(e) => handleChange("business_name", e.target.value)}
                  placeholder="เช่น Planasia Housing Project"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-white placeholder-white/30 outline-none transition-colors focus:border-brand-blue-light focus:bg-white/[0.08]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-white/90">ประเภทธุรกิจ / ธีมเว็บไซต์</label>
                <input
                  required
                  value={form.business_type}
                  onChange={(e) => handleChange("business_type", e.target.value)}
                  placeholder="เช่น Home Builder, Architect, Café"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-white placeholder-white/30 outline-none transition-colors focus:border-brand-blue-light focus:bg-white/[0.08]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-white/90">โทนสีที่ต้องการ</label>
                <input
                  required
                  value={form.color_theme}
                  onChange={(e) => handleChange("color_theme", e.target.value)}
                  placeholder="เช่น Warm Minimalist, Luxurious & Modern"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-white placeholder-white/30 outline-none transition-colors focus:border-brand-blue-light focus:bg-white/[0.08]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-white/90">ข้อความเพิ่มเติม (ไม่บังคับ)</label>
                <textarea
                  value={form.user_custom_notes}
                  onChange={(e) => handleChange("user_custom_notes", e.target.value)}
                  placeholder="รายละเอียดเพิ่มเติมที่อยากให้ AI นำไปใช้..."
                  rows={3}
                  className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-white placeholder-white/30 outline-none transition-colors focus:border-brand-blue-light focus:bg-white/[0.08]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-white/90">
                  ชื่อ Custom Slug / Subdomain (ไม่บังคับ)
                </label>
                <input
                  value={form.slug}
                  onChange={(e) => handleChange("slug", e.target.value)}
                  placeholder="เช่น planasia (ภาษาอังกฤษหรือตัวเลข)"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-white placeholder-white/30 outline-none transition-colors focus:border-brand-blue-light focus:bg-white/[0.08]"
                />
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="mt-8 w-full shadow-[0_0_40px_-8px_rgba(59,110,246,0.45)]"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  กำลังสร้างเว็บไซต์...
                </>
              ) : (
                <>
                  สร้างเว็บไซต์ด้วย AI
                  <ArrowRight className="h-5 w-5" />
                </>
              )}
            </Button>

            {error && (
              <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}

            {result && (
              <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
                <div className="flex items-center gap-2 text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-semibold">สร้างเว็บไซต์สำเร็จ</span>
                </div>

                <p className="mt-2 text-sm text-white/70">Subdomain URL:</p>
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 break-all text-brand-blue-light hover:underline"
                >
                  <Globe className="h-4 w-4" />
                  {result.url}
                </a>

                <p className="mt-3 text-sm text-white/70">Custom Path URL:</p>
                <a
                  href={result.custom_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 break-all text-brand-blue-light hover:underline"
                >
                  <Globe className="h-4 w-4" />
                  {result.custom_url}
                </a>

                <p className="mt-3 text-xs text-white/50">
                  ทดสอบผ่าน path: {" "}
                  <a href={result.preview_url} className="text-brand-blue-light hover:underline">
                    {result.preview_url}
                  </a>
                </p>

                <a
                  href={`/preview/${result.subdomain}`}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand-gradient px-4 py-2 text-sm font-semibold text-white shadow-card transition-all duration-300 hover:shadow-glow"
                >
                  <Monitor className="h-4 w-4" />
                  ดู Preview แบบ Responsive
                </a>
              </div>
            )}
          </form>
        </Container>
      </main>
      <Footer theme="dark" />
    </>
  );
}
