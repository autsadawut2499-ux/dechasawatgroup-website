"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { Switch } from "@/components/ui/Switch";
import { fieldLabelClass, fieldInputClass } from "./formStyles";
import type { SectionSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SectionCustomizerCardProps {
  label: string;
  description: string;
  settings: SectionSettings;
  onToggle: () => void;
  onUpdate: (fields: Partial<SectionSettings>) => void;
  defaultOpen?: boolean;
  children?: ReactNode;
}

export function SectionCustomizerCard({
  label,
  description,
  settings,
  onToggle,
  onUpdate,
  defaultOpen = false,
  children,
}: SectionCustomizerCardProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <motion.div
      layout
      className="overflow-hidden rounded-xl2 border border-ink/5 bg-white shadow-soft"
    >
      <div className="flex items-center gap-4 p-6">
        <Switch checked={settings.enabled} onChange={onToggle} label={`Toggle ${label}`} />
        <div className="flex-1">
          <div className="font-semibold text-ink">{label}</div>
          <div className="text-xs text-ink-faint">{description}</div>
        </div>
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-ink/5"
        >
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }}>
            <ChevronDown className="h-4 w-4" />
          </motion.span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className={cn("overflow-hidden border-t border-ink/5", !settings.enabled && "opacity-60")}
          >
            <div className="space-y-4 p-6">
              <div>
                <label className={fieldLabelClass}>Eyebrow (ข้อความเล็กด้านบน)</label>
                <input
                  value={settings.eyebrow}
                  onChange={(e) => onUpdate({ eyebrow: e.target.value })}
                  className={fieldInputClass}
                />
              </div>
              <div>
                <label className={fieldLabelClass}>หัวข้อหลัก</label>
                <input
                  value={settings.title}
                  onChange={(e) => onUpdate({ title: e.target.value })}
                  className={fieldInputClass}
                />
              </div>
              <div>
                <label className={fieldLabelClass}>คำอธิบายย่อย</label>
                <textarea
                  rows={2}
                  value={settings.subtitle}
                  onChange={(e) => onUpdate({ subtitle: e.target.value })}
                  className={fieldInputClass}
                />
              </div>
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
