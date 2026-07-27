"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: "blue" | "purple";
  delay?: number;
}

export function StatCard({ label, value, icon: Icon, accent = "blue", delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -4 }}
      className="rounded-xl2 border border-ink/5 bg-white p-6 shadow-soft transition-shadow duration-300 hover:shadow-card"
    >
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-card",
            accent === "blue" ? "bg-brand-blue" : "bg-brand-purple"
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <div className="mt-5 text-2xl font-bold text-ink">{value}</div>
      <div className="mt-1 text-sm text-ink-faint">{label}</div>
    </motion.div>
  );
}
