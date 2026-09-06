"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AppWindow, Download, Loader2, Smartphone } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { PwaApp } from "@/lib/pwaApps";

function AppCard({ app, index }: { app: PwaApp; index: number }) {
  const isFree = Number(app.price) <= 0;

  const handleInstall = () => {
    // Fire-and-forget install counter.
    fetch(`/api/pwa-apps/${app.id}/install`, { method: "POST" }).catch(() => {});
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08, duration: 0.5 }}
      className="flex flex-col rounded-2xl border border-ink/10 bg-white p-6 shadow-card transition hover:shadow-card-lg"
    >
      <div className="flex items-center gap-4">
        {app.icon_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin-provided icon URL
          <img
            src={app.icon_url}
            alt={app.name}
            className="h-16 w-16 rounded-2xl object-cover ring-1 ring-ink/10"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gradient text-white">
            <AppWindow className="h-8 w-8" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-bold text-ink">{app.name}</h3>
          {app.tagline && <p className="truncate text-sm text-ink-soft">{app.tagline}</p>}
          <div className="mt-1 flex flex-wrap gap-1.5">
            {app.category && (
              <span className="rounded-full bg-brand-blue/10 px-2 py-0.5 text-[11px] font-semibold text-brand-blue">
                {app.category}
              </span>
            )}
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                isFree ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
              }`}
            >
              {isFree ? "ฟรี" : `฿${Number(app.price).toLocaleString("th-TH")}`}
            </span>
          </div>
        </div>
      </div>

      {app.description && (
        <p className="mt-4 flex-1 text-sm leading-relaxed text-ink-soft">{app.description}</p>
      )}

      <a
        href={app.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleInstall}
        className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-card transition hover:shadow-card-lg"
      >
        <Download className="h-4 w-4" />
        {isFree ? "ติดตั้งฟรี" : "เปิด / ติดตั้งแอป"}
      </a>
    </motion.div>
  );
}

export function AppStoreClient() {
  const [apps, setApps] = useState<PwaApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/pwa-apps")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "โหลดแอปไม่สำเร็จ");
        setApps((data.apps as PwaApp[]) ?? []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "โหลดแอปไม่สำเร็จ"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>
        <Container className="py-16 sm:py-20">
          <SectionHeading
            eyebrow="APP STORE"
            title="เว็บแอปพร้อมใช้ (PWA)"
            subtitle="แอปพลิเคชันบนเว็บที่ติดตั้งได้เหมือนแอปจริง — ไม่ต้องผ่าน App Store / Play Store เปิดใช้ได้ทันทีทุกอุปกรณ์"
          />

          {loading ? (
            <div className="mt-16 flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
            </div>
          ) : error ? (
            <p className="mt-12 text-center text-sm text-ink-soft">{error}</p>
          ) : apps.length === 0 ? (
            <div className="mx-auto mt-12 max-w-md rounded-2xl border border-dashed border-ink/15 bg-surface-off p-10 text-center">
              <Smartphone className="mx-auto h-12 w-12 text-ink-faint" />
              <p className="mt-4 font-semibold text-ink">กำลังเตรียมคลังแอป</p>
              <p className="mt-1 text-sm text-ink-soft">
                PWA ตัวแรกจะเปิดให้ติดตั้งเร็ว ๆ นี้ — ติดตามได้ที่หน้านี้
              </p>
            </div>
          ) : (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {apps.map((app, i) => (
                <AppCard key={app.id} app={app} index={i} />
              ))}
            </div>
          )}
        </Container>
      </main>
      <Footer />
    </div>
  );
}
