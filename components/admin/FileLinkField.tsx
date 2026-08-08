"use client";

import { useRef, useState } from "react";
import { FileUp, Loader2, Link2, Trash2 } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import { deleteSiteImageByUrl, isOwnStorageUrl, readFileAsDataUrl, uploadSiteImage } from "@/lib/storageApi";
import { fieldInputClass, fieldLabelClass } from "./formStyles";

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB for ZIP source packages

interface FileLinkFieldProps {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  label?: string;
  helperText?: string;
}

/** Upload a source ZIP (or paste a cloud link) for post-purchase delivery. */
export function FileLinkField({
  value,
  onChange,
  folder = "store/source",
  label = "Source code / ไฟล์ดาวน์โหลด",
  helperText,
}: FileLinkFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined | null) => {
    if (!file) return;
    setError(null);
    if (file.size > MAX_FILE_SIZE) {
      setError("ขนาดไฟล์ต้องไม่เกิน 50MB — ไฟล์ใหญ่กว่านี้ให้ใส่ลิงก์ Google Drive / cloud แทน");
      return;
    }

    const previous = value;
    setUploading(true);
    try {
      let url: string;
      if (isSupabaseConfigured) {
        url = await uploadSiteImage(file, folder);
      } else {
        url = await readFileAsDataUrl(file);
      }
      onChange(url);
      if (previous && isOwnStorageUrl(previous)) void deleteSiteImageByUrl(previous);
    } catch (err) {
      setError(err instanceof Error ? err.message : "อัปโหลดไฟล์ไม่สำเร็จ");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <label className={fieldLabelClass}>{label}</label>
        <div className="relative">
          <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <input
            value={value}
            onChange={(e) => {
              setError(null);
              onChange(e.target.value.trim());
            }}
            className={`${fieldInputClass} pl-10`}
            placeholder="https://drive.google.com/... หรืออัปโหลด ZIP ด้านล่าง"
          />
        </div>
        {helperText && <p className="mt-1.5 text-xs text-ink-faint">{helperText}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-xl border border-ink/10 bg-surface-off px-4 py-2 text-sm font-medium text-ink-soft transition hover:border-brand-blue/30 hover:text-brand-blue disabled:opacity-60"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
          {uploading ? "กำลังอัปโหลด..." : "อัปโหลดไฟล์ ZIP"}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => {
              if (isOwnStorageUrl(value)) void deleteSiteImageByUrl(value);
              onChange("");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm text-red-500 transition hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
            ล้างลิงก์
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".zip,application/zip,application/x-zip-compressed"
          className="hidden"
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
