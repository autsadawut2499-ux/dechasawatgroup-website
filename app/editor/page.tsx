"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Crown,
  Globe,
  Loader2,
  Monitor,
  Smartphone,
  Sparkles,
  Tablet,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n/useI18n";

type ViewMode = "form" | "preview" | "paywall" | "success";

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

const BUSINESS_TYPES = [
  "คาเฟ่ / ร้านอาหาร / ร้านกาแฟ",
  "คลินิก / ความงาม / สปา",
  "ร้านค้าปลีก / E-commerce / ขายสินค้าออนไลน์",
  "อสังหาริมทรัพย์ / รับสร้างบ้าน / นายหน้า",
  "บริการรับเหมา / ช่างซ่อม / ทำความสะอาด",
  "โรงแรม / ที่พัก / โฮมสเตย์",
  "บริษัทเอเจนซี่ / องค์กร / ที่ปรึกษา",
  "ฟิตเนส / ยิม / สถาบันการศึกษา / คอร์สเรียน",
  "ฟรีแลนซ์ / พอร์ตโฟลิโอส่วนตัว",
  "คลินิกสัตว์แพทย์ / เพ็ทช็อป / อาหารสัตว์",
  "ร้านเสริมสวย / ทำเล็บ / สตูดิโอสัก",
  "ร้านขายยา / ผลิตภัณฑ์เสริมอาหาร / สมุนไพร",
  "ร้านดอกไม้ / รับจัดงานแต่งงาน / อีเวนต์",
  "โลจิสติกส์ / ขนส่งสินค้า / แพ็กของ",
  "บริการบัญชี / กฎหมาย / ที่ปรึกษาธุรกิจ",
  "ช่างภาพ / สตูดิโอถ่ายภาพ / ตัดต่อวิดีโอ",
  "ศูนย์ซ่อมรถ / ประดับยนต์ / คาร์แคร์",
  "ร้านขายเสื้อผ้า / แฟชั่น / เครื่องประดับ",
  "เกษตรกรรม / อุปกรณ์การเกษตร / ต้นไม้",
  "อื่นๆ (ระบุเอง)",
];

const COLOR_THEMES = [
  {
    value: "มินิมอล / เอิร์ธโทน",
    label: "มินิมอล / เอิร์ธโทน (เหมาะกับ คาเฟ่, บ้าน, งานแต่ง)",
  },
  {
    value: "น้ำเงินเข้ม / กรมท่า (Corporate Blue)",
    label: "น้ำเงินเข้ม / กรมท่า — Corporate Blue (เหมาะกับ บริษัท, องค์กร, การเงิน)",
  },
  {
    value: "เขียวธรรมชาติ / สมุนไพร (Eco & Nature)",
    label: "เขียวธรรมชาติ / สมุนไพร — Eco & Nature (เหมาะกับ เกษตร, ออร์แกนิก, คลินิกสุขภาพ)",
  },
  {
    value: "พาสเทลหวาน / น่ารัก",
    label: "พาสเทลหวาน / น่ารัก (เหมาะกับ เบเกอรี่, ร้านเสื้อผ้าเด็ก, สปา)",
  },
  {
    value: "ดำสนิท / ลักชูรี / ดาร์กโมเดิร์น",
    label: "ดำสนิท / ลักชูรี / ดาร์กโมเดิร์น (เหมาะกับ บาร์, สตูดิโอ, แฟชั่นหรู, รถยนต์)",
  },
  {
    value: "ส้มสดใส / พลังงาน (Vibrant Orange)",
    label: "ส้มสดใส / พลังงาน — Vibrant Orange (เหมาะกับ ฟิตเนส, ท่องเที่ยว, อาหาร)",
  },
  {
    value: "แดงทรงพลัง / คลาสสิก",
    label: "แดงทรงพลัง / คลาสสิก (เหมาะกับ ร้านอาหาร, โปรโมชั่น)",
  },
  {
    value: "ม่วงพรีเมียม / ลึกลับ",
    label: "ม่วงพรีเมียม / ลึกลับ (เหมาะกับ ความงาม, เทคโนโลยี, สตูดิโอ)",
  },
  {
    value: "เหลืองทอง / สว่างสดใส",
    label: "เหลืองทอง / สว่างสดใส (เหมาะกับ ร้านทอง, บริการพรีเมียม, โรงแรม)",
  },
  {
    value: "เทาโมเดิร์น / สไตล์ลอฟท์",
    label: "เทาโมเดิร์น / สไตล์ลอฟท์ (เหมาะกับ งานก่อสร้าง, สถาปนิก, ไอที)",
  },
  {
    value: "ฟ้าสดใส / สไตล์เทค",
    label: "ฟ้าสดใส / สไตล์เทค (เหมาะกับ สตาร์ทอัพ, แอปพลิเคชัน, บริการออนไลน์)",
  },
  {
    value: "อื่นๆ (ระบุเฉดสีหรือโค้ดสีเอง)",
    label: "อื่นๆ — ระบุเฉดสีหรือโค้ดสีเอง",
  },
];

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
  {
    key: "onetime",
    name: "ซื้อขาด / PromptPay",
    price: "2,990",
    unit: "บาท (ชำระครั้งเดียว)",
    description: "เปิดใช้งานถาวร ชำระผ่าน QR PromptPay หรือบัตรเครดิต",
    popular: false,
    method: "promptpay",
  },
];

export default function EditorPage() {
  const { t, locale } = useI18n();
  const searchParams = useSearchParams();

  const [form, setForm] = useState({
    business_name: "",
    business_type: "",
    color_theme: "",
    customer_phone: "",
    user_custom_notes: "",
    slug: "",
    default_locale: locale,
    planId: "",
  });
  const [mode, setMode] = useState<ViewMode>("form");
  const [slug, setSlug] = useState<string>("");
  const [siteStatus, setSiteStatus] = useState<SiteStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [slugError, setSlugError] = useState<string | null>(null);
  const [checkingSlug, setCheckingSlug] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const qSlug = params.get("slug");
    const qPaywall = params.get("paywall");
    const qStatus = params.get("status");
    const qSessionId = params.get("session_id");

    const selectedPlan =
      searchParams.get("plan") ||
      localStorage.getItem("skynine_selected_plan") ||
      "standard";
    setForm((f) => ({ ...f, planId: selectedPlan }));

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
    if (key === "slug") {
      const sanitized = value
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "")
        .replace(/--+/g, "-")
        .replace(/^-+|-+$/g, "");
      setForm((prev) => ({ ...prev, [key]: sanitized }));
      return;
    }
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    const slug = form.slug.trim();
    if (!slug) {
      setSlugError(null);
      return;
    }

    const timer = setTimeout(async () => {
      setCheckingSlug(true);
      try {
        const res = await fetch(`/api/check-slug?slug=${encodeURIComponent(slug)}`);
        const data = await res.json();
        if (!res.ok) {
          setSlugError(data.error || t("editor.invalidSlug"));
        } else if (!data.available) {
          setSlugError("ชื่อ URL นี้ถูกใช้ไปแล้ว กรุณาเปลี่ยนชื่อใหม่");
        } else {
          setSlugError(null);
        }
      } catch {
        setSlugError(t("editor.invalidSlug"));
      } finally {
        setCheckingSlug(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [form.slug, t]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (slugError) {
      setError(slugError);
      return;
    }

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
        const detail = data.detail ? ` [status ${data.status || res.status}] ${data.detail}` : "";
        throw new Error((data.error || "เกิดข้อผิดพลาด") + detail);
      }

      setSlug(data.subdomain);
      setSiteStatus(data as unknown as SiteStatus);
      setMode("preview");
      setMessage("สร้างเว็บไซต์สำเร็จ ตรวจสอบตัวอย่างดังล่าง แล้วเลือกแพลนเพื่อ Publish");
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (plan: string, method?: string) => {
    if (!slug) return;
    setCheckoutLoading(plan);
    setError(null);

    try {
      const res = await fetch("/api/create-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, plan, method: method || "card" }),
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
            <select
              required
              value={form.business_type}
              onChange={(e) => handleChange("business_type", e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-white outline-none transition-colors focus:border-brand-blue-light focus:bg-white/[0.08]"
            >
              <option value="" disabled className="bg-luxury-navy text-white/50">
                {t("editor.businessTypePlaceholder")}
              </option>
              {BUSINESS_TYPES.map((type) => (
                <option key={type} value={type} className="bg-luxury-navy text-white">
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-white/90">{t("editor.colorThemeLabel")}</label>
            <select
              required
              value={form.color_theme}
              onChange={(e) => handleChange("color_theme", e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-white outline-none transition-colors focus:border-brand-blue-light focus:bg-white/[0.08]"
            >
              <option value="" disabled className="bg-luxury-navy text-white/50">
                {t("editor.colorThemePlaceholder")}
              </option>
              {COLOR_THEMES.map((theme) => (
                <option key={theme.value} value={theme.value} className="bg-luxury-navy text-white">
                  {theme.label}
                </option>
              ))}
            </select>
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
            <div className="flex overflow-hidden rounded-xl border border-white/10 bg-white/[0.05]">
              <span className="shrink-0 bg-white/10 px-4 py-3 text-sm text-white/70">
                skynine.com/
              </span>
              <input
                value={form.slug}
                onChange={(e) => handleChange("slug", e.target.value)}
                placeholder={t("editor.slugPlaceholder")}
                className="w-full bg-transparent px-4 py-3 text-white placeholder-white/30 outline-none transition-colors focus:bg-white/[0.03]"
              />
            </div>
            {checkingSlug && (
              <p className="mt-1.5 text-xs text-white/50">กำลังตรวจสอบ URL...</p>
            )}
            {slugError && !checkingSlug && (
              <p className="mt-1.5 text-xs text-red-300">{slugError}</p>
            )}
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

  const renderPreview = () => {
    const deviceWidth =
      previewDevice === "desktop"
        ? "w-full"
        : previewDevice === "tablet"
          ? "w-[768px]"
          : "w-[375px]";

    return (
    <>
      <div className="text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-300">
          <Monitor className="h-4 w-4" />
          ตัวอย่างเว็บไซต์ของคุณ
        </div>
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
          ตรวจสอบหน้าตาเว็บก่อนชำระเงิน
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-white/60">
          ลองทดสอบ 5 เมนูหลักและระบบแอดมิน หลังจากพอใจแล้วจึงเลือกแพลนเพื่อ Publish
        </p>
      </div>

      {message && (
        <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center text-emerald-200">
          {message}
        </div>
      )}

      <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-4 shadow-[0_0_60px_-20px_rgba(59,110,246,0.25)] backdrop-blur-xl sm:p-6">
        <div className="mb-4 flex justify-center gap-2">
          {[
            { key: "desktop", label: "Desktop", icon: Monitor },
            { key: "tablet", label: "Tablet", icon: Tablet },
            { key: "mobile", label: "Mobile", icon: Smartphone },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setPreviewDevice(key as "desktop" | "tablet" | "mobile")}
              className={`
                inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-all
                ${
                  previewDevice === key
                    ? "border-brand-blue-light bg-brand-blue-light/20 text-white"
                    : "border-white/10 bg-white/[0.05] text-white/70 hover:bg-white/[0.08]"
                }
              `}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        <div className={`relative mx-auto aspect-[16/9] overflow-hidden rounded-2xl bg-[#0B1221] ${deviceWidth}`}>
          {siteStatus?.subdomain ? (
            <iframe
              title={`Preview ${siteStatus.business_name || siteStatus.subdomain}`}
              src={`/site/${siteStatus.subdomain}?preview=1`}
              className="h-full w-full"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              loading="eager"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-white/50">
              ไม่สามารถโหลด preview ได้
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button
            onClick={() => setMode("paywall")}
            size="lg"
            className="w-full shadow-[0_0_40px_-8px_rgba(59,110,246,0.45)]"
          >
            <CreditCard className="h-5 w-5" />
            ไปชำระเงินและ Publish
          </Button>
          <Button
            onClick={() => setMode("form")}
            size="lg"
            variant="ghost"
            className="w-full"
          >
            กลับไปแก้ไขข้อมูล
          </Button>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}
    </>
  );
};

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
              onClick={() => handleSubscribe(plan.key, (plan as { method?: string }).method || "card")}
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
        <Container className={mode === "preview" ? "max-w-full" : "max-w-2xl"}>
          {mode === "form" && renderForm()}
          {mode === "preview" && renderPreview()}
          {mode === "paywall" && renderPaywall()}
          {mode === "success" && renderSuccess()}
        </Container>
      </main>
      <Footer theme="dark" />
    </>
  );
}
