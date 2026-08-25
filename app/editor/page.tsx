"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Crown,
  Globe,
  Loader2,
  Monitor,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n/useI18n";

type ViewMode = "form" | "paywall" | "success";

type SiteStatus = {
  subdomain: string;
  custom_slug: string | null;
  business_name: string;
  business_type: string;
  color_theme: string;
  user_custom_notes?: string;
  status: "draft" | "published" | "unpublished";
  plan?: string | null;
  paid_at?: string | null;
  url: string;
  custom_url: string;
  preview_url: string;
};

const plans = [
  {
    key: "monthly",
    name: "รายเดือน",
    price: "299",
    unit: "บาท / เดือน",
    description: "เหมาะสำหรับทดลองใช้งาน",
    popular: false,
  },
  {
    key: "annual",
    name: "รายปี",
    price: "2,990",
    unit: "บาท / ปี",
    description: "ประหยัดกว่า 2 เดือน",
    popular: true,
  },
];

export default function EditorPage() {
  const { t, locale } = useI18n();

  const [form, setForm] = useState({
    business_name: "",
    business_type: "",
    color_theme: "",
    customer_phone: "",
    user_custom_notes: "",
    slug: "",
    default_locale: locale,
  });
  const [mode, setMode] = useState<ViewMode>("form");
  const [slug, setSlug] = useState<string>("");
  const [siteStatus, setSiteStatus] = useState<SiteStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const qSlug = params.get("slug");
    const qPaywall = params.get("paywall");
    const qStatus = params.get("status");
    const qSessionId = params.get("session_id");

    if (qSlug) {
      setSlug(qSlug);
      fetchStatus(qSlug);

      if (qPaywall === "1") {
        setMode("paywall");
      } else if (qStatus === "success") {
        setMode("success");
        setMessage("ชำระเงินสำเร็จ กำลังตรวจสอบสถานะ...");
        if (qSessionId) {
          verifyPayment(qSessionId, qSlug);
        }
      } else if (qStatus === "cancel") {
        setMode("paywall");
        setMessage("การชำระเงินถูกยกเลิก กรุณาเลือกแพลนใหม่อีกครั้ง");
      }
    }
  }, []);

  useEffect(() => {
    if (mode !== "success" || !slug) return;

    const interval = setInterval(() => {
      fetchStatus(slug).then((status) => {
        if (status?.status === "published") {
          setMessage(null);
        }
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [mode, slug]);

  async function fetchStatus(target: string): Promise<SiteStatus | null> {
    try {
      const res = await fetch(`/api/site-status?slug=${encodeURIComponent(target)}`);
      const data = await res.json();
      if (res.ok) {
        setSiteStatus(data);
        return data;
      }
      setError(data.error || "ไม่สามารถโหลดสถานะเว็บไซต์");
      return null;
    } catch {
      setError("ไม่สามารถโหลดสถานะเว็บไซต์");
      return null;
    }
  }

  async function verifyPayment(sessionId: string, target: string) {
    try {
      const res = await fetch("/api/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId, slug: target }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("ระบบตรวจสอบการชำระเงินสำเร็จ กำลังอัปเดตสถานะ...");
        await fetchStatus(target);
      } else {
        setError(data.error || "ตรวจสอบการชำระเงินไม่สำเร็จ");
      }
    } catch {
      setError("ไม่สามารถตรวจสอบการชำระเงินได้");
    }
  }

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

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

      setSlug(data.subdomain);
      setSiteStatus(data as unknown as SiteStatus);
      setMode("paywall");
      setMessage("สร้างเว็บไซต์สำเร็จ กรุณาเลือกแพลนเพื่อ Publish");
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (plan: string) => {
    if (!slug) return;
    setCheckoutLoading(plan);
    setError(null);

    try {
      const res = await fetch("/api/create-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, plan }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "ไม่สามารถสร้าง checkout ได้");
      }

      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setCheckoutLoading(null);
    }
  };

  const renderForm = () => (
    <>
      <div className="text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm">
          <Sparkles className="h-4 w-4 text-brand-blue-light" />
          AI Web Generator
        </div>
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
          {t("editor.title")}
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-white/60">
          {t("editor.subtitle")}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-12 rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-[0_0_60px_-20px_rgba(59,110,246,0.25)] backdrop-blur-xl sm:p-10"
      >
        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-white/90">{t("editor.businessNameLabel")}</label>
            <input
              required
              value={form.business_name}
              onChange={(e) => handleChange("business_name", e.target.value)}
              placeholder={t("editor.businessNamePlaceholder")}
              className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-white placeholder-white/30 outline-none transition-colors focus:border-brand-blue-light focus:bg-white/[0.08]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-white/90">{t("editor.businessTypeLabel")}</label>
            <input
              required
              value={form.business_type}
              onChange={(e) => handleChange("business_type", e.target.value)}
              placeholder={t("editor.businessTypePlaceholder")}
              className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-white placeholder-white/30 outline-none transition-colors focus:border-brand-blue-light focus:bg-white/[0.08]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-white/90">{t("editor.colorThemeLabel")}</label>
            <input
              required
              value={form.color_theme}
              onChange={(e) => handleChange("color_theme", e.target.value)}
              placeholder={t("editor.colorThemePlaceholder")}
              className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-white placeholder-white/30 outline-none transition-colors focus:border-brand-blue-light focus:bg-white/[0.08]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-white/90">{t("editor.customerPhoneLabel")}</label>
            <input
              required
              type="tel"
              value={form.customer_phone}
              onChange={(e) => handleChange("customer_phone", e.target.value)}
              placeholder={t("editor.customerPhonePlaceholder")}
              className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-white placeholder-white/30 outline-none transition-colors focus:border-brand-blue-light focus:bg-white/[0.08]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-white/90">{t("editor.customNotesLabel")}</label>
            <textarea
              value={form.user_custom_notes}
              onChange={(e) => handleChange("user_custom_notes", e.target.value)}
              placeholder={t("editor.customNotesPlaceholder")}
              rows={3}
              className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-white placeholder-white/30 outline-none transition-colors focus:border-brand-blue-light focus:bg-white/[0.08]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-white/90">{t("editor.languageLabel")}</label>
            <select
              value={form.default_locale}
              onChange={(e) => handleChange("default_locale", e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-white outline-none transition-colors focus:border-brand-blue-light focus:bg-white/[0.08]"
            >
              <option value="th" className="bg-luxury-navy">ไทย</option>
              <option value="en" className="bg-luxury-navy">English</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-white/90">
              {t("editor.slugLabel")}
            </label>
            <input
              value={form.slug}
              onChange={(e) => handleChange("slug", e.target.value)}
              placeholder={t("editor.slugPlaceholder")}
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
              {t("editor.generating")}
            </>
          ) : (
            <>
              {t("editor.generate")}
              <ArrowRight className="h-5 w-5" />
            </>
          )}
        </Button>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}
      </form>
    </>
  );

  const renderPaywall = () => (
    <>
      <div className="text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm">
          <Crown className="h-4 w-4 text-brand-blue-light" />
          เลือกแพลนเพื่อ Publish
        </div>
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
          กำลังจะปล่อยเว็บไซต์ให้ทำงานจริง
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-white/60">
          {siteStatus?.business_name
            ? `เว็บไซต์ "${siteStatus.business_name}" สร้างเสร็จแล้ว เลือกแพลนเพื่อ Publish ทันที`
            : "เว็บไซต์ของคุณสร้างเสร็จแล้ว เลือกแพลนเพื่อ Publish"}
        </p>
      </div>

      {message && (
        <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center text-emerald-200">
          {message}
        </div>
      )}

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        {plans.map((plan) => (
          <div
            key={plan.key}
            className={`
              relative rounded-3xl border p-6 transition-all duration-300 sm:p-8
              ${
                plan.popular
                  ? "border-brand-blue-light bg-white/[0.08] shadow-[0_0_60px_-20px_rgba(59,110,246,0.35)]"
                  : "border-white/10 bg-white/[0.04] hover:border-white/20"
              }
            `}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-gradient px-4 py-1 text-xs font-bold text-white shadow">
                Best Value
              </div>
            )}
            <div className="mb-4 text-lg font-semibold text-white">{plan.name}</div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-white">{plan.price}</span>
              <span className="text-white/60">{plan.unit}</span>
            </div>
            <p className="mt-3 text-sm text-white/60">{plan.description}</p>

            <Button
              onClick={() => handleSubscribe(plan.key)}
              disabled={!!checkoutLoading}
              className="mt-6 w-full"
              size="lg"
            >
              {checkoutLoading === plan.key ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  กำลังเชื่อมต่อ Stripe...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  เลือกแพลนนี้
                </>
              )}
            </Button>
          </div>
        ))}
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}
    </>
  );

  const renderSuccess = () => (
    <>
      <div className="text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          {siteStatus?.status === "published" ? "Publish สำเร็จ" : "กำลังดำเนินการ"}
        </div>
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
          {siteStatus?.status === "published" ? "เว็บไซต์ของคุณ Live แล้ว" : "รอสักครู่ ระบบกำลังเปิดใช้งาน"}
        </h1>
        {message && (
          <p className="mx-auto mt-4 max-w-lg text-white/60">{message}</p>
        )}
      </div>

      {siteStatus?.status === "published" ? (
        <div className="mt-10 rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-6 sm:p-10">
          <p className="text-sm text-white/70">Subdomain URL:</p>
          <a
            href={siteStatus.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 break-all text-brand-blue-light hover:underline"
          >
            <Globe className="h-4 w-4" />
            {siteStatus.url}
          </a>

          <p className="mt-4 text-sm text-white/70">Custom Path URL:</p>
          <a
            href={siteStatus.custom_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 break-all text-brand-blue-light hover:underline"
          >
            <Globe className="h-4 w-4" />
            {siteStatus.custom_url}
          </a>

          <a
            href={siteStatus.preview_url}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-gradient px-4 py-2 text-sm font-semibold text-white shadow-card transition-all duration-300 hover:shadow-glow"
          >
            <Monitor className="h-4 w-4" />
            ดู Preview แบบ Responsive
          </a>
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center justify-center gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-white/70">
          <Loader2 className="h-8 w-8 animate-spin text-brand-blue-light" />
          กำลังรอ Stripe Webhook ยืนยันการชำระเงิน...
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}
    </>
  );

  return (
    <>
      <Navbar theme="dark" forceSolid />
      <main className="min-h-screen bg-[#050A1C] px-6 py-32">
        <Container className="max-w-2xl">
          {mode === "form" && renderForm()}
          {mode === "paywall" && renderPaywall()}
          {mode === "success" && renderSuccess()}
        </Container>
      </main>
      <Footer theme="dark" />
    </>
  );
}
