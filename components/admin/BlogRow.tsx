"use client";

import { Pencil, Trash2 } from "lucide-react";
import { formatDate, cn } from "@/lib/utils";
import type { BlogPost } from "@/lib/types";

interface BlogRowProps {
  item: BlogPost;
  onEdit: () => void;
  onDelete: () => void;
}

export function BlogRow({ item, onEdit, onDelete }: BlogRowProps) {
  return (
    <div className="flex items-center gap-4 rounded-xl2 border border-ink/5 bg-white p-4 shadow-soft">
      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-off">
        {item.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs can be any external host
          <img
            src={item.coverImageUrl}
            alt={item.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-semibold text-ink">{item.title}</span>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium",
              item.published ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
            )}
          >
            {item.published ? "เผยแพร่แล้ว" : "แบบร่าง"}
          </span>
        </div>
        <div className="line-clamp-1 text-sm text-ink-faint">{item.excerpt}</div>
        <div className="mt-0.5 text-xs text-ink-faint">/blog/{item.slug} · {formatDate(item.createdAt)}</div>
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
    </div>
  );
}
