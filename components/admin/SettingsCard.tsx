"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

interface SettingsCardProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function SettingsCard({ title, description, children }: SettingsCardProps) {
  return (
    <motion.div layout className="overflow-hidden rounded-xl2 border border-ink/5 bg-white shadow-soft">
      <div className="border-b border-ink/5 p-6">
        <div className="font-semibold text-ink">{title}</div>
        {description && <div className="mt-1 text-xs text-ink-faint">{description}</div>}
      </div>
      <div className="space-y-4 p-6">{children}</div>
    </motion.div>
  );
}
