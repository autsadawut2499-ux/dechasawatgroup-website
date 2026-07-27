"use client";

import { AlertTriangle } from "lucide-react";

interface MissingTableBannerProps {
  tableName: string;
  /** One or more migration files to run, in order. */
  migrationFile?: string | string[];
}

/**
 * Friendly notice shown in the admin panel when Supabase is configured but a
 * required table/column hasn't been created yet, instead of leaving admins
 * staring at empty/blank data with only a console error to explain why.
 */
export function MissingTableBanner({
  tableName,
  migrationFile = "supabase/migrations/20260724_2_create_site_settings_and_more.sql",
}: MissingTableBannerProps) {
  const migrationFiles = Array.isArray(migrationFile) ? migrationFile : [migrationFile];

  return (
    <div className="mb-6 flex items-start gap-3 rounded-xl2 border border-amber-200 bg-amber-50 p-4 text-amber-800">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="text-sm leading-relaxed">
        <p className="font-semibold">
          ยังไม่พบตาราง/คอลัมน์ที่จำเป็นสำหรับ <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">{tableName}</code> ใน Supabase
        </p>
        <p className="mt-1 text-amber-700">
          กรุณารันไฟล์{migrationFiles.length > 1 ? "ต่อไปนี้ตามลำดับ" : ""} ใน Supabase SQL Editor ของโปรเจกต์นี้ครั้งเดียว
          จากนั้นรีเฟรชหน้านี้ — ระหว่างนี้ระบบจะใช้ข้อมูลว่างชั่วคราวและจะไม่ทำให้หน้าเว็บพัง
        </p>
        <ul className="mt-1.5 space-y-0.5">
          {migrationFiles.map((file) => (
            <li key={file}>
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">{file}</code>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
