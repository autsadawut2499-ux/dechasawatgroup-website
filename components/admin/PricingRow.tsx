"use client";

import { Reorder, useDragControls } from "framer-motion";
import { GripVertical, Pencil, Sparkles, Trash2 } from "lucide-react";
import type { PricingPlan } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PricingRowProps {
  item: PricingPlan;
  onEdit: () => void;
  onDelete: () => void;
}

export function PricingRow({ item, onEdit, onDelete }: PricingRowProps) {
  const controls = useDragControls();

  return (
    <Reorder.Item
      value={item}
      id={item.id}
      dragListener={false}
      dragControls={controls}
      whileDrag={{ scale: 1.02, boxShadow: "0 20px 40px -12px rgba(30,34,51,0.18)" }}
      className="flex items-center gap-4 rounded-xl2 border border-ink/5 bg-white p-5 shadow-soft"
    >
      <button
        onPointerDown={(e) => controls.start(e)}
        className="cursor-grab touch-none text-ink-faint transition-colors hover:text-ink active:cursor-grabbing"
        aria-label="Drag to reorder"
      >
        <GripVertical className="h-5 w-5" />
      </button>
      <span
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-card",
          item.highlighted ? "bg-gold-gradient text-luxury-navy" : "bg-luxury-gradient"
        )}
      >
        <Sparkles className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-semibold text-ink">{item.name}</span>
          {item.highlighted && (
            <span className="shrink-0 rounded-full bg-luxury-gold/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-luxury-gold-dark">
              แนะนำ
            </span>
          )}
        </div>
        <div className="line-clamp-1 text-sm text-ink-faint">
          {item.price === "0" ? "ฟรี" : `${item.price} ${item.currency}`} · {item.features.length} ฟีเจอร์
        </div>
      </div>
      <button
        onClick={onEdit}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-brand-blue/10 hover:text-brand-blue"
        aria-label="Edit"
      >
        <Pencil className="h-4 w-4" />
      </button>
      <button
        onClick={onDelete}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-red-50 hover:text-red-500"
        aria-label="Delete"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </Reorder.Item>
  );
}
