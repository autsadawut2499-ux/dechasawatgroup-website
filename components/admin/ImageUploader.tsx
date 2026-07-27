"use client";

import { useRef, useState, type DragEvent } from "react";
import { motion } from "framer-motion";
import { ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import { uploadSiteImage, deleteSiteImageByUrl, readFileAsDataUrl, isOwnStorageUrl } from "@/lib/storageApi";
import { cn } from "@/lib/utils";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  /** Storage sub-folder to organize uploads, e.g. "portfolio" or "services". */
  folder: string;
  label?: string;
  helperText?: string;
  aspectClassName?: string;
}

export function ImageUploader({
  value,
  onChange,
  folder,
  label = "รูปภาพ",
  helperText,
  aspectClassName = "aspect-video",
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = async (file: File | undefined | null) => {
    if (!file) return;
    setError(null);

    if (!file.type.startsWith("image/")) {
      setError("กรุณาเลือกไฟล์รูปภาพเท่านั้น");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError("ขนาดไฟล์ต้องไม่เกิน 5MB");
      return;
    }

    const previousValue = value;
    setUploading(true);
    try {
      const newUrl = isSupabaseConfigured ? await uploadSiteImage(file, folder) : await readFileAsDataUrl(file);
      onChange(newUrl);
      if (isOwnStorageUrl(previousValue)) {
        void deleteSiteImageByUrl(previousValue);
      }
    } catch (err) {
      console.error("[ImageUploader] Upload failed:", err);
      setError(err instanceof Error ? err.message : "อัปโหลดรูปภาพไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    if (isOwnStorageUrl(value)) {
      void deleteSiteImageByUrl(value);
    }
    onChange("");
    setError(null);
  };

  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-ink">{label}</label>

      <div
        onDragOver={(e: DragEvent) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e: DragEvent) => {
          e.preventDefault();
          setDragActive(false);
          void handleFile(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "group relative overflow-hidden rounded-xl2 border-2 border-dashed transition-colors duration-200",
          dragActive ? "border-brand-blue bg-brand-blue/5" : "border-ink/15 bg-surface-off",
          aspectClassName
        )}
      >
        {value ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- uploaded/admin-provided images can be any host or a data URL */}
            <img src={value} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-ink/0 opacity-0 transition-opacity duration-200 group-hover:bg-ink/40 group-hover:opacity-100">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-ink-soft shadow-card transition-colors hover:text-brand-blue"
                aria-label="เปลี่ยนรูปภาพ"
                title="เปลี่ยนรูปภาพ"
              >
                <UploadCloud className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-ink-soft shadow-card transition-colors hover:text-red-500"
                aria-label="ลบรูปภาพ"
                title="ลบรูปภาพ"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-ink-faint transition-colors hover:text-brand-blue"
          >
            <ImagePlus className="h-7 w-7" />
            <span className="text-sm font-medium">คลิกเพื่ออัปโหลด หรือลากไฟล์รูปภาพมาวางที่นี่</span>
            <span className="text-xs">PNG, JPG, WEBP ไม่เกิน 5MB</span>
          </button>
        )}

        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <Loader2 className="h-6 w-6 text-brand-blue" />
            </motion.div>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {error ? (
        <p className="mt-2 text-xs text-red-500">{error}</p>
      ) : helperText ? (
        <p className="mt-2 text-xs text-ink-faint">{helperText}</p>
      ) : null}

      {!isSupabaseConfigured && !error && (
        <p className="mt-2 text-xs text-amber-600">
          ยังไม่ได้เชื่อมต่อ Supabase — รูปภาพจะถูกเก็บไว้ในเบราว์เซอร์นี้เท่านั้น (ไม่ซิงก์ข้ามอุปกรณ์)
        </p>
      )}
    </div>
  );
}
