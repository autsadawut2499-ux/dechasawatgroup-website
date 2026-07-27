"use client";

import { motion } from "framer-motion";
import { ArrowRight, Code2, Layers3, Rocket, Globe, Star, Users } from "lucide-react";
import { useSiteStore } from "@/store/useSiteStore";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { FloatingShapes } from "@/components/ui/FloatingShapes";

export function Hero() {
  const { hero } = useSiteStore((state) => state.content);

  if (!hero.enabled) return null;

  const scrollTo = (selector: string) =>
    document.querySelector(selector)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#0A0F1F] from-0% via-[#182342] via-70% to-white to-100% pb-32 pt-40 lg:pb-40 lg:pt-48"
    >
      <FloatingShapes variant="hero" />

      <Container className="relative grid grid-cols-1 items-center gap-16 lg:grid-cols-[1fr_0.95fr] lg:gap-12 xl:gap-20">
        <div className="max-w-xl">
          <motion.span
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm"
          >
            <Rocket className="h-4 w-4 text-brand-blue-light" />
            {hero.eyebrow}
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-[3.25rem]"
          >
            {hero.title.split(" ").map((word, i) =>
              i % 5 === 4 ? (
                <span
                  key={i}
                  className="bg-gradient-to-r from-brand-blue-light to-brand-purple-light bg-clip-text text-transparent"
                >
                  {word}{" "}
                </span>
              ) : (
                `${word} `
              )
            )}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-6 text-lg font-medium text-brand-blue-light"
          >
            {hero.subtitle}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-4 text-base leading-relaxed text-white/70"
          >
            {hero.description}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-10 flex flex-col gap-4 sm:flex-row"
          >
            <Button onClick={() => scrollTo("#contact")}>
              {hero.primaryCta}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              className="border-white/20 bg-white/10 text-white shadow-none hover:border-white/40 hover:text-white hover:bg-white/15"
              onClick={() => scrollTo("#portfolio")}
            >
              {hero.secondaryCta}
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="mt-14 grid grid-cols-3 gap-6 border-t border-white/15 pt-8"
          >
            {hero.stats.map((stat) => (
              <div key={stat.id}>
                <div className="text-2xl font-bold text-white sm:text-3xl">{stat.value}</div>
                <div className="mt-1 text-xs text-white/55 sm:text-sm">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto hidden w-full max-w-lg lg:block"
        >
          <div className="absolute inset-8 rounded-[2.5rem] bg-brand-gradient opacity-60 blur-3xl" />

          <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-white/[0.07] shadow-glow backdrop-blur-2xl">
            <div className="flex items-center gap-2 border-b border-white/10 px-6 py-4">
              <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
              <span className="ml-3 text-xs font-medium text-white/50">dechasawatgroup.com</span>
            </div>

            <div className="grid grid-cols-2 gap-5 p-8">
              {[Code2, Layers3, Globe, Rocket].map((Icon, idx) => (
                <motion.div
                  key={idx}
                  animate={{ y: [0, -14, 0] }}
                  transition={{
                    duration: 4 + idx,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: idx * 0.4,
                  }}
                  whileHover={{ scale: 1.12 }}
                  className="flex aspect-square items-center justify-center rounded-2xl border border-white/10 bg-white/10 shadow-card"
                >
                  <Icon className="h-9 w-9 text-brand-blue-light sm:h-10 sm:w-10" strokeWidth={1.5} />
                </motion.div>
              ))}
            </div>

            <div className="space-y-3 border-t border-white/10 px-8 py-6">
              <div className="flex items-center justify-between text-xs text-white/60">
                <span>Project Delivery</span>
                <span className="font-semibold text-white">98%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: "0%" }}
                  whileInView={{ width: "98%" }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-brand-gradient"
                />
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 20, y: -12 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.7, delay: 0.7 }}
            className="absolute -right-6 -top-6 flex animate-float items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 shadow-glow backdrop-blur-xl sm:-right-10"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-white">
              <Users className="h-4 w-4" />
            </span>
            <div>
              <div className="text-sm font-bold text-white">80+</div>
              <div className="text-[11px] text-white/60">ลูกค้าที่ไว้วางใจ</div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20, y: 12 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.7, delay: 0.85 }}
            className="absolute -bottom-8 -left-6 flex animate-float-slow items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 shadow-glow backdrop-blur-xl sm:-left-10"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-white">
              <Star className="h-4 w-4" />
            </span>
            <div>
              <div className="text-sm font-bold text-white">4.9/5</div>
              <div className="text-[11px] text-white/60">ความพึงพอใจลูกค้า</div>
            </div>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
