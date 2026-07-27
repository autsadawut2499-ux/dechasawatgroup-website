"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "./Modal";
import { Button } from "@/components/ui/Button";
import { ImageUploader } from "./ImageUploader";
import { ICON_MAP, ICON_OPTIONS } from "@/lib/icons";
import { fieldLabelClass, fieldInputClass } from "./formStyles";
import type { IconKey, ServiceItem } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ServiceFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<ServiceItem, "id">) => void;
  initialData?: ServiceItem | null;
}

const EMPTY_FORM = { icon: "code" as IconKey, imageUrl: "", title: "", description: "" };

export function ServiceFormModal({ open, onClose, onSubmit, initialData }: ServiceFormModalProps) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (open) {
      setForm(
        initialData
          ? {
              icon: initialData.icon,
              imageUrl: initialData.imageUrl ?? "",
              title: initialData.title,
              description: initialData.description,
            }
          : EMPTY_FORM
      );
    }
  }, [open, initialData]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description) return;
    onSubmit(form);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={initialData ? "แก้ไขบริการ" : "เพิ่มบริการใหม่"}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <ImageUploader
          value={form.imageUrl}
          onChange={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
          folder="services"
          label="รูปภาพบริการ (ไม่บังคับ)"
          aspectClassName="aspect-square"
          helperText="หากอัปโหลดรูปภาพ จะแสดงรูปแทนไอคอนด้านล่างบนการ์ดบริการ"
        />

        <div>
          <label className={fieldLabelClass}>ไอคอน</label>
          <div className="grid grid-cols-5 gap-2">
            {ICON_OPTIONS.map((option) => {
              const Icon = ICON_MAP[option.key];
              const active = form.icon === option.key;
              return (
                <button
                  type="button"
                  key={option.key}
                  onClick={() => setForm((f) => ({ ...f, icon: option.key }))}
                  title={option.label}
                  className={cn(
                    "flex h-12 items-center justify-center rounded-xl border transition-all duration-200",
                    active
                      ? "border-transparent bg-brand-gradient text-white shadow-card scale-105"
                      : "border-ink/10 text-ink-soft hover:border-brand-blue/40 hover:text-brand-blue"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className={fieldLabelClass}>ชื่อบริการ</label>
          <input
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className={fieldInputClass}
            placeholder="เช่น Custom Web Development"
          />
        </div>

        <div>
          <label className={fieldLabelClass}>รายละเอียด</label>
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className={fieldInputClass}
            placeholder="อธิบายรายละเอียดบริการ..."
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            ยกเลิก
          </Button>
          <Button type="submit">{initialData ? "บันทึกการแก้ไข" : "เพิ่มบริการ"}</Button>
        </div>
      </form>
    </Modal>
  );
}
