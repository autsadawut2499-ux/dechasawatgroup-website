"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Sparkles } from "lucide-react";
import { useSiteStore } from "@/store/useSiteStore";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface NavbarProps {
  /**
   * Pages without a dark Hero section behind the transparent top bar (e.g.
   * /blog) should render the "solid" (dark text, blurred white background)
   * styling from the very first paint — otherwise the logo/nav text stays
   * white-on-white (invisible) until the user scrolls past 24px.
   */
  forceSolid?: boolean;
}

export function Navbar({ forceSolid = false }: NavbarProps = {}) {
  const { navbar } = useSiteStore((state) => state.content);
  const [scrolledPast, setScrolledPast] = useState(false);
  const [open, setOpen] = useState(false);
  const scrolled = forceSolid || scrolledPast;

  useEffect(() => {
    if (forceSolid) return;
    const onScroll = () => setScrolledPast(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [forceSolid]);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled ? "bg-white/80 shadow-soft backdrop-blur-lg" : "bg-transparent"
      )}
    >
      <Container className="flex h-20 items-center justify-between">
        <a href={forceSolid ? "/" : "#home"} className="group flex items-center gap-2">
          {navbar.logoImageUrl ? (
            <motion.img
              whileHover={{ scale: 1.06 }}
              src={navbar.logoImageUrl}
              alt={`${navbar.logoText} ${navbar.logoSubText}`}
              className="h-10 w-10 rounded-xl object-cover shadow-card"
            />
          ) : (
            <motion.span
              whileHover={{ rotate: 12, scale: 1.08 }}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-card"
            >
              <Sparkles className="h-5 w-5" />
            </motion.span>
          )}
          <span className={cn("text-lg font-bold transition-colors duration-300", scrolled ? "text-ink" : "text-white")}>
            {navbar.logoText}
            <span className={scrolled ? "text-brand-blue" : "text-brand-blue-light"}>{navbar.logoSubText}</span>
          </span>
        </a>

        <nav className="hidden items-center gap-8 lg:flex">
          {navbar.links.map((link) => (
            <a
              key={link.id}
              href={link.href}
              className={cn(
                "relative text-sm font-medium transition-colors after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:bg-brand-gradient after:transition-all after:duration-300 hover:after:w-full",
                scrolled ? "text-ink-soft hover:text-brand-blue" : "text-white/80 hover:text-white"
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:block">
          <Button size="sm" onClick={() => document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" })}>
            {navbar.ctaLabel}
          </Button>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-lg lg:hidden",
            scrolled ? "text-ink" : "text-white"
          )}
          aria-label="Toggle menu"
        >
          <AnimatePresence mode="wait" initial={false}>
            {open ? (
              <motion.span key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                <X className="h-6 w-6" />
              </motion.span>
            ) : (
              <motion.span key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
                <Menu className="h-6 w-6" />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </Container>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-ink/5 bg-white/95 backdrop-blur-lg lg:hidden"
          >
            <Container className="flex flex-col gap-1 py-4">
              {navbar.links.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-ink-soft transition-colors hover:bg-ink/5 hover:text-brand-blue"
                >
                  {link.label}
                </a>
              ))}
              <Button
                size="sm"
                className="mt-2 w-full"
                onClick={() => {
                  setOpen(false);
                  document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                {navbar.ctaLabel}
              </Button>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
