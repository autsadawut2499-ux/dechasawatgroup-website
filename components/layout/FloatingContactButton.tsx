"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Phone, X } from "lucide-react";
import { useSiteStore } from "@/store/useSiteStore";
import { LineIcon } from "@/components/icons/LineIcon";
import { cn } from "@/lib/utils";

interface ContactOption {
  key: string;
  label: string;
  href: string;
  external: boolean;
  className: string;
  icon: ReactNode;
}

/**
 * Expandable floating action button, fixed to the bottom-right corner of
 * every public page. Renders nothing if disabled or if the admin hasn't
 * filled in a LINE link / phone number yet — both values are pulled live
 * from `content.floatingContact` (Supabase `site_settings` table, synced by
 * `useSiteSettingsSync`), never hardcoded.
 */
export function FloatingContactButton() {
  const floatingContact = useSiteStore((state) => state.content.floatingContact);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [floatingContact.enabled, floatingContact.lineUrl, floatingContact.phone]);

  if (!floatingContact.enabled) return null;

  const lineUrl = floatingContact.lineUrl.trim();
  const phone = floatingContact.phone.trim();
  if (!lineUrl && !phone) return null;

  const options: ContactOption[] = [];
  if (lineUrl) {
    options.push({
      key: "line",
      label: "แชทผ่าน LINE",
      href: lineUrl,
      external: true,
      className: "bg-[#06C755] hover:bg-[#05b34c]",
      icon: <LineIcon className="h-6 w-6 text-white" />,
    });
  }
  if (phone) {
    options.push({
      key: "phone",
      label: "โทรเลย",
      href: `tel:${phone.replace(/[^0-9+]/g, "")}`,
      external: false,
      className: "bg-brand-gradient",
      icon: <Phone className="h-5 w-5 text-white" strokeWidth={2} />,
    });
  }

  return (
    <div
      ref={containerRef}
      className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 sm:bottom-8 sm:right-8"
    >
      <AnimatePresence>
        {open &&
          options.map((option, index) => (
            <motion.a
              key={option.key}
              href={option.href}
              target={option.external ? "_blank" : undefined}
              rel={option.external ? "noreferrer" : undefined}
              initial={{ opacity: 0, y: 16, scale: 0.5 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.5 }}
              transition={{ type: "spring", stiffness: 420, damping: 24, delay: index * 0.06 }}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              className="flex items-center gap-3"
              onClick={() => setOpen(false)}
            >
              <span className="whitespace-nowrap rounded-lg bg-ink px-3 py-1.5 text-xs font-medium text-white shadow-card">
                {option.label}
              </span>
              <span
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-full text-white shadow-glow transition-colors duration-300",
                  option.className
                )}
              >
                {option.icon}
              </span>
            </motion.a>
          ))}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        aria-label={open ? "ปิดเมนูติดต่อ" : "เปิดเมนูติดต่อด่วน"}
        aria-expanded={open}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-brand-gradient text-white shadow-glow"
      >
        {!open && (
          <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-brand-blue/50" aria-hidden />
        )}
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
            >
              <X className="h-6 w-6" />
            </motion.span>
          ) : (
            <motion.span
              key="open"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
            >
              <MessageCircle className="h-6 w-6" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
