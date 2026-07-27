"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSiteStore } from "@/store/useSiteStore";
import { useServiceItems } from "@/hooks/useServiceItems";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StaggerGroup, StaggerItem } from "@/components/ui/AnimatedSection";
import { FloatingShapes } from "@/components/ui/FloatingShapes";
import { ICON_MAP } from "@/lib/icons";
import { cn } from "@/lib/utils";

/** How long each background slide stays on screen before crossfading to the next one. */
const SLIDE_INTERVAL_MS = 6000;

export function Services() {
  const { services } = useSiteStore((state) => state.content);
  const { items, loading } = useServiceItems();
  const images = services.backgroundImages;
  const hasBackground = images.length > 0;
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (activeIndex >= images.length) setActiveIndex(0);
  }, [images.length, activeIndex]);

  useEffect(() => {
    if (images.length < 2) return;
    const id = setInterval(() => {
      setActiveIndex((i) => (i + 1) % images.length);
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(id);
  }, [images.length]);

  if (!services.enabled) return null;

  return (
    <section
      id="services"
      className={cn(
        "relative overflow-hidden py-24 lg:py-32",
        hasBackground ? "bg-luxury-navy" : "bg-white"
      )}
    >
      {hasBackground ? (
        <>
          <AnimatePresence initial={false}>
            <motion.div
              key={`${activeIndex}-${images[activeIndex]}`}
              initial={{ opacity: 0, scale: 1 }}
              animate={{ opacity: 1, scale: 1.08 }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 1.4, ease: "easeInOut" },
                scale: { duration: SLIDE_INTERVAL_MS / 1000 + 1.4, ease: "linear" },
              }}
              aria-hidden
              className="absolute inset-0"
              style={{
                backgroundImage: `url(${images[activeIndex]})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            />
          </AnimatePresence>
          {/* Dark overlay keeps the (light, solid) heading text and service cards popping regardless of which photo is showing. */}
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-b from-luxury-navy/85 via-luxury-charcoal/75 to-luxury-navy/90"
          />
        </>
      ) : (
        <FloatingShapes variant="section" />
      )}
      <Container className="relative">
        <SectionHeading
          eyebrow={services.eyebrow}
          title={services.title}
          subtitle={services.subtitle}
          light={hasBackground}
        />

        {loading && items.length === 0 ? (
          <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-52 animate-pulse rounded-xl2 bg-surface-off" />
            ))}
          </div>
        ) : (
        <StaggerGroup className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const Icon = ICON_MAP[item.icon];
            return (
              <StaggerItem key={item.id}>
                <motion.article
                  whileHover={{ y: -8, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="group relative h-full overflow-hidden rounded-xl2 border border-ink/5 bg-surface-off p-8 shadow-soft transition-shadow duration-300 hover:shadow-card"
                >
                  <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-brand-gradient-soft opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
                  <motion.div
                    whileHover={{ rotate: 8, scale: 1.1 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="relative mb-6 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-brand-gradient text-white shadow-card"
                  >
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- admin-provided/uploaded URLs can be any host or data URL
                      <img
                        src={item.imageUrl}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    ) : Icon ? (
                      <Icon className="h-7 w-7" strokeWidth={1.75} />
                    ) : null}
                  </motion.div>
                  <h3 className="relative text-xl font-semibold text-ink">{item.title}</h3>
                  <p className="relative mt-3 text-sm leading-relaxed text-ink-soft">
                    {item.description}
                  </p>
                </motion.article>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
        )}

        {hasBackground && images.length > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2.5">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`แสดงภาพพื้นหลังที่ ${idx + 1}`}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  idx === activeIndex ? "w-7 bg-white" : "w-1.5 bg-white/35 hover:bg-white/60"
                )}
              />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
