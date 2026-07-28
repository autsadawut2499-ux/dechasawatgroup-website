"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { useSiteStore } from "@/store/useSiteStore";
import { usePortfolioItems } from "@/hooks/usePortfolioItems";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StaggerGroup, StaggerItem } from "@/components/ui/AnimatedSection";
import type { PortfolioItem } from "@/lib/types";
import { cn, parsePortfolioEmbed } from "@/lib/utils";

export function Portfolio() {
  const portfolio = useSiteStore((state) => state.content.portfolio);
  const { items, loading } = usePortfolioItems();
  const [activeCategory, setActiveCategory] = useState("All");
  const [selected, setSelected] = useState<PortfolioItem | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((item) => item.category)));
    return ["All", ...unique];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (activeCategory === "All") return items;
    return items.filter((item) => item.category === activeCategory);
  }, [items, activeCategory]);

  const embed = selected?.link ? parsePortfolioEmbed(selected.link) : { embedSrc: null, openUrl: null };

  if (!portfolio.enabled) return null;

  return (
    <section id="portfolio" className="relative bg-surface-off py-24 lg:py-32">
      <Container>
        <SectionHeading eyebrow={portfolio.eyebrow} title={portfolio.title} subtitle={portfolio.subtitle} />

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={cn(
                "relative rounded-full px-5 py-2 text-sm font-medium transition-colors duration-300",
                activeCategory === category
                  ? "text-white"
                  : "bg-white text-ink-soft hover:text-brand-blue"
              )}
            >
              {activeCategory === category && (
                <motion.span
                  layoutId="portfolio-tab"
                  className="absolute inset-0 rounded-full bg-brand-gradient"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <span className="relative">{category}</span>
            </button>
          ))}
        </div>

        {loading && items.length === 0 ? (
          <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-xl2 bg-white shadow-soft"
              />
            ))}
          </div>
        ) : (
        <StaggerGroup className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => (
              <StaggerItem key={item.id} layout>
                <motion.button
                  onClick={() => setSelected(item)}
                  whileHover={{ y: -10 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                  className="group relative block w-full overflow-hidden rounded-xl2 bg-white text-left shadow-soft transition-shadow duration-300 hover:shadow-card"
                >
                  <div className="relative h-52 w-full overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs can be any external host */}
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <span className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-brand-blue backdrop-blur">
                      {item.category}
                    </span>
                    <motion.span
                      initial={{ opacity: 0, scale: 0.6 }}
                      whileHover={{ opacity: 1, scale: 1 }}
                      className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-brand-gradient text-white opacity-0 shadow-card transition-opacity duration-300 group-hover:opacity-100"
                    >
                      <ArrowUpRight className="h-5 w-5" />
                    </motion.span>
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                      {item.description}
                    </p>
                  </div>
                </motion.button>
              </StaggerItem>
            ))}
          </AnimatePresence>
        </StaggerGroup>
        )}

        {!loading && items.length === 0 && (
          <div className="mt-14 rounded-xl2 border border-dashed border-ink/15 py-16 text-center text-sm text-ink-faint">
            ยังไม่มีผลงานให้แสดง
          </div>
        )}
      </Container>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 24 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto overflow-x-hidden rounded-2xl bg-white shadow-glow"
            >
              <button
                onClick={() => setSelected(null)}
                className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink shadow-soft transition-colors hover:bg-white"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Original beautiful cover image preview */}
              <div className="relative h-64 w-full sm:h-80">
                {/* eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs can be any external host */}
                <img
                  src={selected.imageUrl}
                  alt={selected.title}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>

              <div className="p-8">
                <span className="inline-block rounded-full bg-brand-gradient-soft px-3 py-1 text-xs font-semibold text-brand-blue">
                  {selected.category}
                </span>
                <h3 className="mt-4 text-2xl font-bold text-ink">{selected.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{selected.description}</p>

                {/* Live embed preview (Canva HTML embed code or Canva view URL) */}
                {embed.embedSrc ? (
                  <div className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-surface-off shadow-soft">
                    <div className="relative w-full" style={{ paddingTop: "56.25%" }}>
                      <iframe
                        key={embed.embedSrc}
                        src={embed.embedSrc}
                        title={selected.title}
                        className="absolute inset-0 h-full w-full border-0"
                        loading="lazy"
                        allowFullScreen
                        allow="fullscreen"
                      />
                    </div>
                  </div>
                ) : null}

                {embed.openUrl ? (
                  <a
                    href={embed.openUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-gradient px-6 py-3 text-sm font-medium text-white shadow-card transition-transform hover:scale-105"
                  >
                    {embed.embedSrc ? "เปิดดูแบบเต็มหน้าจอ" : "ดูรายละเอียดเพิ่มเติม"}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
