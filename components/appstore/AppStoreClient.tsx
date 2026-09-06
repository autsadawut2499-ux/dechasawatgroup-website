"use client";

import { motion } from "framer-motion";
import { AppWindow, Clock, ExternalLink, Smartphone } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PWA_APPS, type PwaApp } from "@/lib/pwaApps";

function AppCard({ app, index }: { app: PwaApp; index: number }) {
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
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold text-ink">{app.name}</h3>
          <p className="truncate text-sm text-ink-soft">{app.tagline}</p>
          {app.category && (
            <span className="mt-1 inline-block rounded-full bg-brand-blue/10 px-2 py-0.5 text-[11px] font-semibold text-brand-blue">
              {app.category}
            </span>
          )}
        </div>
      </div>

      {app.description && (
        <p className="mt-4 flex-1 text-sm leading-relaxed text-ink-soft">{app.description}</p>
      )}

      {app.coming_soon ? (
        <span className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-ink/10 bg-surface-off px-4 py-2.5 text-sm font-semibold text-ink-faint">
          <Clock className="h-4 w-4" />
          เร็ว ๆ นี้
        </span>
      ) : (
        <a
          href={app.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-card transition hover:shadow-card-lg"
        >
          <ExternalLink className="h-4 w-4" />
          เปิด / ติดตั้งแอป
        </a>
      )}
    </motion.div>
  );
}

export function AppStoreClient() {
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

          {PWA_APPS.length === 0 ? (
            <div className="mx-auto mt-12 max-w-md rounded-2xl border border-dashed border-ink/15 bg-surface-off p-10 text-center">
              <Smartphone className="mx-auto h-12 w-12 text-ink-faint" />
              <p className="mt-4 font-semibold text-ink">กำลังเตรียมคลังแอป</p>
              <p className="mt-1 text-sm text-ink-soft">
                PWA ตัวแรกจะเปิดให้ติดตั้งเร็ว ๆ นี้ — ติดตามได้ที่หน้านี้
              </p>
            </div>
          ) : (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {PWA_APPS.map((app, i) => (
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
