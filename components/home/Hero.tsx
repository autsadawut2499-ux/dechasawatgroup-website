"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  FileText,
  Image,
  Images,
  Menu,
  Plus,
  Share2,
  ShoppingBag,
  Sparkles,
  Type,
} from "lucide-react";
import { useSiteStore } from "@/store/useSiteStore";
import { useI18n } from "@/lib/i18n/useI18n";
import { Container } from "@/components/ui/Container";
import { FloatingShapes } from "@/components/ui/FloatingShapes";

const editorTools = [
  { icon: Plus, label: "Add Section" },
  { icon: Type, label: "Text & Typography" },
  { icon: Image, label: "Image & Media" },
  { icon: Menu, label: "Menu & Navigation" },
  { icon: Images, label: "Gallery & Albums" },
  { icon: FileText, label: "Blog Posts" },
  { icon: ShoppingBag, label: "Product Listing" },
  { icon: Share2, label: "Social Media" },
  { icon: BookOpen, label: "Pages Blog" },
];

const colorSwatches = ["#F3C6B6", "#C9D7E6", "#2563EB", "#1E3A8A", "#111827"];

const phoneProducts = [
  { name: "Oslo pehart Match", color: "#3B6EF6" },
  { name: "Oslo chair", color: "#A78BFA" },
  { name: "Nordic arm", color: "#F3C6B6" },
];

export function Hero() {
  const { t } = useI18n();
  const { hero } = useSiteStore((state) => state.content);

  if (!hero.enabled) return null;

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#050A1C] pb-24 pt-32 lg:pb-32 lg:pt-40"
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(59,110,246,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(59,110,246,0.04)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <FloatingShapes variant="hero" />

      <Container className="relative z-10">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm"
          >
            <Sparkles className="h-4 w-4 text-brand-blue-light" />
            {t("hero.badge")}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            {t("hero.titleLeft")}
            {" "}{t("hero.titleCenter")}
            <span className="bg-gradient-to-r from-brand-blue-light to-brand-purple-light bg-clip-text text-transparent">
              Sky
            </span>
            <span className="bg-gradient-to-r from-brand-blue-light to-brand-purple-light bg-clip-text text-transparent">
              Nine
            </span>
            {" "}{t("hero.titleRight")}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/70"
          >
            {t("hero.subtitle")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-8 flex justify-center"
          >
            <motion.a
              href="/templates"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 400, damping: 18 }}
              className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-2xl bg-brand-gradient px-8 py-4 text-base font-semibold text-white shadow-[0_0_45px_-8px_rgba(59,110,246,0.55)] transition-all duration-300 hover:shadow-[0_0_70px_-4px_rgba(108,147,255,0.75)]"
            >
              <span className="relative z-10">{t("hero.ctaPrimary")}</span>
              <ArrowRight className="relative z-10 h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
              <span className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-r from-brand-blue to-brand-purple opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-100" />
              <span className="absolute -inset-[100%] -z-10 bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 transition-all duration-500 group-hover:translate-x-[100%] group-hover:opacity-100" />
            </motion.a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-16 flex w-full flex-col items-start justify-center gap-6 lg:flex-row lg:items-start"
        >
          <div className="hidden w-48 shrink-0 flex-col gap-3 rounded-2xl border border-white/10 bg-[#0B1221]/60 p-4 shadow-[0_0_40px_-12px_rgba(59,110,246,0.25)] backdrop-blur-xl lg:flex">
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-white/90">
              <Sparkles className="h-4 w-4 text-brand-blue-light" />
              AI Web Editor
            </div>
            <div className="grid grid-cols-3 gap-2">
              {editorTools.map((tool) => (
                <motion.div
                  key={tool.label}
                  whileHover={{ scale: 1.08 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  className="flex cursor-default flex-col items-center gap-1 rounded-xl border border-white/10 bg-white/[0.05] p-2 text-white/80 transition-colors hover:border-brand-blue-light/40 hover:bg-white/[0.08] hover:text-white hover:shadow-[0_0_12px_-2px_rgba(108,147,255,0.45)]"
                >
                  <tool.icon className="h-4 w-4" />
                  <span className="text-[8px] leading-tight text-center">{tool.label}</span>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="relative w-full max-w-3xl">
            <div className="absolute -inset-4 rounded-[2.5rem] bg-brand-blue/20 blur-3xl" />
            <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0B1221] shadow-[0_0_60px_-15px_rgba(59,110,246,0.35)]">
              <div className="flex items-center gap-2 border-b border-white/10 bg-[#0E1626] px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                <div className="ml-4 flex flex-1 items-center justify-between rounded-md bg-white/5 px-3 py-1.5">
                  <span className="text-xs text-white/40">dechasawatgroup.com/editor</span>
                  <div className="flex gap-2">
                    <div className="h-3.5 w-3.5 rounded-full border border-white/20 bg-white/10" />
                    <div className="h-3.5 w-3.5 rounded-full border border-white/20 bg-white/10" />
                  </div>
                </div>
              </div>

              <div className="flex h-[320px] sm:h-[380px]">
                <div className="hidden w-14 flex-col items-center gap-4 border-r border-white/10 bg-[#0B1221] p-3 md:flex">
                  <Plus className="h-4 w-4 text-brand-blue-light" />
                  <Type className="h-4 w-4 text-white/50" />
                  <Image className="h-4 w-4 text-white/50" />
                  <Menu className="h-4 w-4 text-white/50" />
                  <ShoppingBag className="h-4 w-4 text-white/50" />
                </div>

                <div className="relative flex-1 p-3 sm:p-4">
                  <img
                    src="https://images.pexels.com/photos/30410067/pexels-photo-30410067.jpeg?auto=compress&cs=tinysrgb&w=1200&h=750&dpr=1&fit=crop"
                    alt="Stylish couple wearing hoodies and sunglasses"
                    className="h-full w-full rounded-xl object-cover object-center"
                  />

                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                    <div className="rounded-xl border border-white/15 bg-[#0B1221]/70 px-3 py-2 backdrop-blur-md">
                      <p className="mb-1.5 text-[10px] font-medium text-white/70">Edit color profile</p>
                      <div className="flex gap-1.5">
                        {colorSwatches.map((color) => (
                          <div
                            key={color}
                            className="h-6 w-6 rounded-full border border-white/20 shadow-sm"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="hidden items-center gap-2 rounded-xl border border-white/15 bg-[#0B1221]/70 px-3 py-2 backdrop-blur-md sm:flex">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-gradient text-white">
                        <Sparkles className="h-3.5 w-3.5" />
                      </div>
                      <span className="text-xs font-semibold text-white">AI Powered</span>
                      <ArrowRight className="h-3 w-3 text-white/60" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="hidden w-44 shrink-0 flex-col gap-4 lg:flex">
            <div className="relative mx-auto w-40 overflow-hidden rounded-[2.25rem] border-[6px] border-[#1B2235] bg-[#0B1221] shadow-[0_0_40px_-8px_rgba(167,139,250,0.35)]">
              <div className="absolute left-1/2 top-3 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-black/40" />
              <div className="h-[300px] overflow-y-auto p-3 pt-8 [scrollbar-width:none]">
                <div className="mb-3 h-24 w-full overflow-hidden rounded-xl bg-gradient-to-br from-brand-blue/30 to-brand-purple/30">
                  <img
                    src="https://images.unsplash.com/photo-1572635196237-14b3f281503f?q=80&w=600&auto=format&fit=crop"
                    alt="Product preview"
                    className="h-full w-full object-cover opacity-90"
                  />
                </div>
                <p className="text-xs font-semibold text-white">Oslo pehart Match</p>
                <p className="mb-3 text-[10px] text-white/50">Premium collection</p>
                <div className="space-y-2">
                  {phoneProducts.map((product) => (
                    <div
                      key={product.name}
                      className="flex items-center gap-2 rounded-xl bg-white/[0.05] p-2"
                    >
                      <div
                        className="h-8 w-8 rounded-lg"
                        style={{ backgroundColor: product.color }}
                      />
                      <div>
                        <p className="text-[10px] font-medium text-white/90">{product.name}</p>
                        <p className="text-[9px] text-white/40">In stock</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
