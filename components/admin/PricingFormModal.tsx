"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { fieldLabelClass, fieldInputClass } from "./formStyles";
import type { PricingPlan } from "@/lib/types";

interface PricingFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<PricingPlan, "id">) => void;
  initialData?: PricingPlan | null;
}

const EMPTY_FORM = {
  name: "",
  badge: "",
  audience: "",
  price: "",
  currency: "บาท",
  priceNote: "",
  ctaLabel: "เลือกแพ็กเกจนี้",
  highlighted: false,
  features: [""],
};

export function PricingFormModal({ open, onClose, onSubmit, initialData }: PricingFormModalProps) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (open) {
      setForm(
        initialData
          ? {
              name: initialData.name,
              badge: initialData.badge,
              audience: initialData.audience,
              price: initialData.price,
              currency: initialData.currency,
              priceNote: initialData.priceNote,
              ctaLabel: initialData.ctaLabel,
              highlighted: initialData.highlighted,
              features: initialData.features.length > 0 ? initialData.features : [""],
            }
          : EMPTY_FORM
      );
    }
  }, [open, initialData]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.price) return;
    onSubmit({ ...form, features: form.features.map((f) => f.trim()).filter(Boolean) });
    onClose();
  };

  const updateFeature = (index: number, value: string) => {
    setForm((f) => ({ ...f, features: f.features.map((feat, i) => (i === index ? value : feat)) }));
  };

  const addFeature = () => setForm((f) => ({ ...f, features: [...f.features, ""] }));

  const removeFeature = (index: number) =>
    setForm((f) => ({ ...f, features: f.features.filter((_, i) => i !== index) }));

  return (
    <Modal open={open} onClose={onClose} title={initialData ? "แก้ไขแพ็กเกจราคา" : "เพิ่มแพ็กเกจราคาใหม่"}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={fieldLabelClass}>ชื่อแพ็กเกจ</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className={fieldInputClass}
              placeholder="เช่น Starter"
            />
          </div>
          <div>
            <label className={fieldLabelClass}>ป้ายกำกับ (ไม่บังคับ)</label>
            <input
              value={form.badge}
              onChange={(e) => setForm((f) => ({ ...f, badge: e.target.value }))}
              className={fieldInputClass}
              placeholder="เช่น เริ่มต้นฟรี! / ยอดนิยม"
            />
          </div>
        </div>

        <div>
          <label className={fieldLabelClass}>เหมาะสำหรับ</label>
          <textarea
            required
            rows={2}
            value={form.audience}
            onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value }))}
            className={fieldInputClass}
            placeholder="เหมาะสำหรับ: ..."
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={fieldLabelClass}>ราคา</label>
            <input
              required
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              className={fieldInputClass}
              placeholder="เช่น 6,900 หรือ 0"
            />
          </div>
          <div>
            <label className={fieldLabelClass}>หน่วย</label>
            <input
              value={form.currency}
              onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
              className={fieldInputClass}
              placeholder="บาท"
            />
          </div>
          <div>
            <label className={fieldLabelClass}>คำอธิบายราคา</label>
            <input
              value={form.priceNote}
              onChange={(e) => setForm((f) => ({ ...f, priceNote: e.target.value }))}
              className={fieldInputClass}
              placeholder="เช่น จ่ายครั้งเดียวจบ"
            />
          </div>
        </div>

        <div>
          <label className={fieldLabelClass}>ข้อความปุ่ม (CTA)</label>
          <input
            value={form.ctaLabel}
            onChange={(e) => setForm((f) => ({ ...f, ctaLabel: e.target.value }))}
            className={fieldInputClass}
            placeholder="เลือกแพ็กเกจนี้"
          />
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-ink/10 bg-surface-off p-4">
          <Switch
            checked={form.highlighted}
            onChange={(v) => setForm((f) => ({ ...f, highlighted: v }))}
            label="Toggle highlighted plan"
          />
          <div>
            <div className="text-sm font-medium text-ink">แพ็กเกจแนะนำ (Highlighted)</div>
            <div className="text-xs text-ink-faint">เน้นการ์ดนี้ด้วยกรอบสีทองและป้าย &quot;ยอดนิยม&quot;</div>
          </div>
        </div>

        <div>
          <label className={fieldLabelClass}>ฟีเจอร์เด่น</label>
          <div className="space-y-2.5">
            {form.features.map((feature, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  value={feature}
                  onChange={(e) => updateFeature(idx, e.target.value)}
                  className={fieldInputClass}
                  placeholder={`ฟีเจอร์ที่ ${idx + 1}`}
                />
                <button
                  type="button"
                  onClick={() => removeFeature(idx)}
                  disabled={form.features.length <= 1}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-faint transition-colors hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Remove feature"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addFeature}
            className="mt-2.5 flex items-center gap-1.5 text-sm font-medium text-brand-blue transition-colors hover:text-brand-blue-dark"
          >
            <Plus className="h-4 w-4" /> เพิ่มฟีเจอร์
          </button>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            ยกเลิก
          </Button>
          <Button type="submit">{initialData ? "บันทึกการแก้ไข" : "เพิ่มแพ็กเกจ"}</Button>
        </div>
      </form>
    </Modal>
  );
}
