"use client";

import { Pencil, Trash2 } from "lucide-react";
import { formatDate, cn } from "@/lib/utils";
import { formatStorePrice, storeCategoryLabel, type StoreProduct } from "@/lib/storeTypes";

interface StoreProductRowProps {
  item: StoreProduct;
  onEdit: () => void;
  onDelete: () => void;
}

export function StoreProductRow({ item, onEdit, onDelete }: StoreProductRowProps) {
  return (
    <div className="flex items-center gap-4 rounded-xl2 border border-ink/5 bg-white p-4 shadow-soft">
      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-off">
        {item.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.thumbnailUrl} alt={item.name} className="absolute inset-0 h-full w-full object-cover" />
        ) : null}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate font-semibold text-ink">{item.name}</span>
          <span className="shrink-0 rounded-full bg-brand-blue/10 px-2 py-0.5 text-[11px] font-medium text-brand-blue">
            {storeCategoryLabel(item.category)}
          </span>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium",
              item.published ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
            )}
          >
            {item.published ? "เผยแพร่แล้ว" : "แบบร่าง"}
          </span>
        </div>
        <div className="mt-0.5 line-clamp-1 text-sm text-ink-faint">
          {item.authorName} · {formatStorePrice(item.price, item.isFree)} · /store/{item.slug}
        </div>
        <div className="mt-0.5 text-xs text-ink-faint">{formatDate(item.updatedAt || item.createdAt)}</div>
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
