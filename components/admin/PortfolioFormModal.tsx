"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "./Modal";
import { Button } from "@/components/ui/Button";
import { ImageUploader } from "./ImageUploader";
import { fieldLabelClass, fieldInputClass } from "./formStyles";
import type { PortfolioItem } from "@/lib/types";

interface PortfolioFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<PortfolioItem, "id">) => void;
  initialData?: PortfolioItem | null;
}

const EMPTY_FORM = { title: "", description: "", imageUrl: "", link: "", category: "" };

export function PortfolioFormModal({ open, onClose, onSubmit, initialData }: PortfolioFormModalProps) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (open) {
      setForm(
        initialData
          ? {
              title: initialData.title,
              description: initialData.description,
              imageUrl: initialData.imageUrl,
              link: initialData.link,
              category: initialData.category,
            }
          : EMPTY_FORM
      );
    }
  }, [open, initialData]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.imageUrl || !form.category) return;
    onSubmit(form);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={initialData ? "แก้ไขผลงาน" : "เพิ่มผลงานใหม่"}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className={fieldLabelClass}>ชื่อผลงาน</label>
          <input
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className={fieldInputClass}
            placeholder="เช่น E-commerce Platform"
          />
        </div>

        <div>
          <label className={fieldLabelClass}>หมวดหมู่</label>
          <input
            required
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            className={fieldInputClass}
            placeholder="เช่น Platform, Website, Ready-to-use"
          />
        </div>

        <div>
          <label className={fieldLabelClass}>รายละเอียด</label>
          <textarea
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className={fieldInputClass}
            placeholder="อธิบายรายละเอียดผลงาน..."
          />
        </div>

        <ImageUploader
          value={form.imageUrl}
          onChange={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
          folder="portfolio"
          label="รูปภาพผลงาน"
          helperText="อัปโหลดรูปภาพจากคอมพิวเตอร์ของคุณโดยตรง — ระบบจะอัปโหลดขึ้น Supabase Storage ให้อัตโนมัติ"
        />

        <div>
          <label className={fieldLabelClass}>ลิงก์ / โค้ด Embed ผลงาน</label>
          <textarea
            rows={4}
            value={form.link}
            onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
            className={fieldInputClass}
            placeholder={'วางได้ 2 แบบ:\n1) โค้ด Embed จาก Canva (แนะนำ)\n2) ลิงก์ https://www.canva.com/design/.../view'}
          />
          <p className="mt-1.5 text-xs text-ink-faint">
            ใน Canva กด Share → Embed → Copy — วางโค้ด HTML ทั้งก้อนที่นี่ ระบบจะแสดงพรีวิวในหน้าต่างผลงาน
            (ถ้าวางแค่ลิงก์เว็บทั่วไปที่ฝังไม่ได้ ระบบจะโชว์รูปปก + ปุ่มเปิดลิงก์ตามเดิม)
          </p>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            ยกเลิก
          </Button>
          <Button type="submit">{initialData ? "บันทึกการแก้ไข" : "เพิ่มผลงาน"}</Button>
        </div>
      </form>
    </Modal>
  );
}
