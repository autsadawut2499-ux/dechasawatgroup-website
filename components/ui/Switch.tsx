"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SwitchProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  label?: string;
}

export function Switch({ checked, onChange, label }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors duration-300",
        checked ? "bg-brand-gradient" : "bg-ink/15"
      )}
      aria-label={label}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="h-6 w-6 rounded-full bg-white shadow-md"
        style={{ marginLeft: checked ? "auto" : 0 }}
      />
    </button>
  );
}
