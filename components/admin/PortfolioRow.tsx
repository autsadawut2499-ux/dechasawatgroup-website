"use client";

import { Reorder, useDragControls } from "framer-motion";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import type { PortfolioItem } from "@/lib/types";

interface PortfolioRowProps {
  item: PortfolioItem;
  onEdit: () => void;
  onDelete: () => void;
}

export function PortfolioRow({ item, onEdit, onDelete }: PortfolioRowProps) {
  const controls = useDragControls();

  return (
    <Reorder.Item
      value={item}
      id={item.id}
      dragListener={false}
      dragControls={controls}
      whileDrag={{ scale: 1.02, boxShadow: "0 20px 40px -12px rgba(30,34,51,0.18)" }}
      className="flex items-center gap-4 rounded-xl2 border border-ink/5 bg-white p-4 shadow-soft"
    >
      <button
        onPointerDown={(e) => controls.start(e)}
        className="cursor-grab touch-none text-ink-faint transition-colors hover:text-ink active:cursor-grabbing"
        aria-label="Drag to reorder"
      >
        <GripVertical className="h-5 w-5" />
      </button>
      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-off">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs can be any external host
          <img
            src={item.imageUrl}
            alt={item.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-semibold text-ink">{item.title}</span>
          <span className="shrink-0 rounded-full bg-brand-gradient-soft px-2 py-0.5 text-[11px] font-medium text-brand-blue">
            {item.category}
          </span>
        </div>
        <div className="line-clamp-1 text-sm text-ink-faint">{item.description}</div>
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
