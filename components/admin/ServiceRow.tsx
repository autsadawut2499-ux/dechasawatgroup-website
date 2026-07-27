"use client";

import { Reorder, useDragControls } from "framer-motion";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { ICON_MAP } from "@/lib/icons";
import type { ServiceItem } from "@/lib/types";

interface ServiceRowProps {
  item: ServiceItem;
  onEdit: () => void;
  onDelete: () => void;
}

export function ServiceRow({ item, onEdit, onDelete }: ServiceRowProps) {
  const controls = useDragControls();
  const Icon = ICON_MAP[item.icon];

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
      <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-gradient text-white shadow-card">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin-provided/uploaded URLs can be any host or data URL
          <img src={item.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : Icon ? (
          <Icon className="h-5 w-5" />
        ) : null}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold text-ink">{item.title}</div>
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
