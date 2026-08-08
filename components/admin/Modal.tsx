"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Wider panel for long admin forms (e.g. Digital Store product editor). */
  size?: "md" | "lg";
  /** Dark panel for Digital Store checkout. */
  tone?: "light" | "dark";
}

export function Modal({ open, onClose, title, children, size = "md", tone = "light" }: ModalProps) {
  const dark = tone === "dark";
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={cn(
            "fixed inset-0 z-[70] flex items-center justify-center p-4 backdrop-blur-sm",
            dark ? "bg-black/70" : "bg-ink/50"
          )}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "max-h-[90vh] w-full overflow-y-auto rounded-xl2 p-8",
              size === "lg" ? "max-w-3xl" : "max-w-lg",
              dark
                ? "border border-white/10 bg-luxury-charcoal text-white shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]"
                : "bg-white shadow-glow"
            )}
          >
            <div className="mb-6 flex items-center justify-between">
              <h3 className={cn("text-lg font-semibold", dark ? "text-white" : "text-ink")}>{title}</h3>
              <button
                onClick={onClose}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                  dark
                    ? "text-white/50 hover:bg-white/10 hover:text-white"
                    : "text-ink-faint hover:bg-ink/5 hover:text-ink"
                )}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
