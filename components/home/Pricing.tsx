"use client";

import { motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { useSiteStore } from "@/store/useSiteStore";
import { usePricingPlans } from "@/hooks/usePricingPlans";
import { Container } from "@/components/ui/Container";
import { AnimatedSection, StaggerGroup, StaggerItem } from "@/components/ui/AnimatedSection";
import { cn } from "@/lib/utils";

export function Pricing() {
  const { pricing } = useSiteStore((state) => state.content);
  const { items, loading } = usePricingPlans();

  if (!pricing.enabled) return null;

  const scrollToContact = () =>
    document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" });

  return (
    <section
      id="pricing"
      className="relative overflow-hidden bg-luxury-gradient py-24 lg:py-32"
    >
      {/* Luxury ambient glow + fine grid texture */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="animate-blob animate-float-slow absolute -top-24 left-[-6rem] h-96 w-96 rounded-full bg-luxury-gold/10 blur-3xl" />
        <div className="animate-blob animate-float absolute bottom-[-8rem] right-[-6rem] h-[26rem] w-[26rem] rounded-full bg-luxury-gold/[0.08] blur-3xl [animation-delay:-4s]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(201,166,107,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(201,166,107,0.6) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      <Container className="relative">
        <AnimatedSection className="mx-auto max-w-2xl text-center">
          <span className="mb-4 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-luxury-gold">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-luxury-gold/70" />
            {pricing.eyebrow}
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-luxury-gold/70" />
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {pricing.title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/60 sm:text-lg">
            {pricing.subtitle}
          </p>
        </AnimatedSection>

        {loading && items.length === 0 ? (
          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-[26rem] animate-pulse rounded-2xl bg-white/5" />
            ))}
          </div>
        ) : (
          <StaggerGroup className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 lg:items-stretch">
            {items.map((plan) => (
              <StaggerItem key={plan.id} className={cn(plan.highlighted && "lg:-mt-4 lg:mb-4")}>
                <motion.article
                  whileHover={{ y: -8 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                  className={cn(
                    "group relative flex h-full flex-col overflow-hidden rounded-2xl border p-8 backdrop-blur-sm transition-shadow duration-300",
                    plan.highlighted
                      ? "border-luxury-gold/60 bg-white/[0.06] shadow-gold"
                      : "border-white/10 bg-white/[0.03] hover:border-luxury-gold/30"
                  )}
                >
                  {plan.highlighted && (
                    <div className="absolute inset-x-0 top-0 h-1 bg-gold-gradient" />
                  )}

                  {plan.badge && (
                    <span
                      className={cn(
                        "mb-5 inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wide",
                        plan.highlighted
                          ? "bg-gold-gradient text-luxury-navy"
                          : "border border-luxury-gold/40 text-luxury-gold"
                      )}
                    >
                      {plan.highlighted && <Sparkles className="h-3 w-3" />}
                      {plan.badge}
                    </span>
                  )}

                  <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                  <p className="mt-2.5 min-h-[3.5rem] text-sm leading-relaxed text-white/55">
                    {plan.audience}
                  </p>

                  <div className="mt-6 border-t border-white/10 pt-6">
                    {plan.price === "0" ? (
                      <div className="bg-gold-gradient bg-clip-text text-4xl font-extrabold text-transparent">
                        ฟรี!
                      </div>
                    ) : (
                      <div className="flex items-baseline gap-2">
                        <span className="bg-gold-gradient bg-clip-text text-3xl font-extrabold text-transparent sm:text-4xl">
                          {plan.price}
                        </span>
                        <span className="text-sm font-medium text-white/50">{plan.currency}</span>
                      </div>
                    )}
                    {plan.priceNote && (
                      <p className="mt-2 text-xs leading-relaxed text-white/40">{plan.priceNote}</p>
                    )}
                  </div>

                  <ul className="mt-7 flex-1 space-y-3.5">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-sm text-white/75">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-luxury-gold/15 text-luxury-gold">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                        <span className="leading-relaxed">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={scrollToContact}
                    className={cn(
                      "mt-8 w-full rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-300",
                      plan.highlighted
                        ? "bg-gold-gradient text-luxury-navy shadow-gold hover:brightness-110"
                        : "border border-luxury-gold/40 text-luxury-gold hover:bg-luxury-gold/10"
                    )}
                  >
                    {plan.ctaLabel}
                  </motion.button>
                </motion.article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}

        {!loading && items.length === 0 && (
          <div className="mt-16 rounded-2xl border border-dashed border-white/15 py-16 text-center text-sm text-white/40">
            ยังไม่มีแพ็กเกจราคาให้แสดง
          </div>
        )}
      </Container>
    </section>
  );
}
