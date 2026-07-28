"use client";

import { Trash2 } from "lucide-react";
import { ImageUploader } from "./ImageUploader";
import { deleteSiteImageByUrl, isOwnStorageUrl } from "@/lib/storageApi";
import { cn } from "@/lib/utils";

interface ImageListUploaderProps {
  values: string[];
  onChange: (next: string[]) => void;
  /** Storage sub-folder to organize uploads, e.g. "services/background". */
  folder: string;
  addLabel?: string;
  helperText?: string;
  aspectClassName?: string;
}

/** Multi-image gallery manager: shows uploaded thumbnails with a remove button, plus an uploader tile to add more. */
export function ImageListUploader({
  values,
  onChange,
  folder,
  addLabel = "เพิ่มรูปภาพ",
  helperText,
  aspectClassName = "aspect-video",
}: ImageListUploaderProps) {
  const images = values ?? [];

  const handleAdd = (url: string) => {
    if (!url) return;
    onChange([...images, url]);
  };

  const handleRemove = (url: string) => {
    if (isOwnStorageUrl(url)) {
      void deleteSiteImageByUrl(url);
    }
    onChange(images.filter((v) => v !== url));
  };

  return (
    <div>
      {images.length > 0 && (
        <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className={cn(
                "group relative overflow-hidden rounded-xl2 border border-ink/10 bg-surface-off",
                aspectClassName
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- admin-uploaded images can be any host or data URL */}
              <img src={url} alt="" className="absolute inset-0 h-full w-full object-cover" />
              <span className="absolute bottom-1.5 left-1.5 rounded-md bg-ink/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
                {idx + 1}
              </span>
              <div className="absolute inset-0 flex items-center justify-center bg-ink/0 opacity-0 transition-opacity duration-200 group-hover:bg-ink/40 group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => handleRemove(url)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-ink-soft shadow-card transition-colors hover:text-red-500"
                  aria-label="ลบรูปภาพนี้ออกจากสไลด์"
                  title="ลบรูปภาพนี้ออกจากสไลด์"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ImageUploader
        value=""
        onChange={handleAdd}
        folder={folder}
        label={images.length > 0 ? "เพิ่มรูปภาพอีก" : addLabel}
        helperText={helperText}
        aspectClassName={aspectClassName}
      />
    </div>
  );
}
