"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/admin/Modal";
import { Button } from "@/components/ui/Button";
import { formatStorePrice, type StoreProduct } from "@/lib/storeTypes";

const darkLabel = "mb-2 block text-sm font-medium text-white/75";
const darkInput =
  "w-full rounded-xl border border-white/10 bg-luxury-navy/70 px-4 py-2.5 text-sm text-white placeholder:text-white/30 transition focus:border-brand-blue/50 focus:outline-none focus:ring-4 focus:ring-brand-blue/15";

interface StoreCheckoutModalProps {
  open: boolean;
  onClose: () => void;
  product: StoreProduct;
}

export function StoreCheckoutModal({ open, onClose, product }: StoreCheckoutModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneOrderId, setDoneOrderId] = useState<string | null>(null);

  const isPaidCheckout = !product.isFree && product.price > 0;

  const resetAndClose = () => {
    setName("");
    setEmail("");
    setPhone("");
    setNote("");
    setError(null);
    setDoneOrderId(null);
    setSubmitting(false);
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !phone.trim()) {
      setError("กรุณากรอกชื่อและเบอร์โทรศัพท์");
      return;
    }
    setSubmitting(true);
    try {
      if (isPaidCheckout) {
        const res = await fetch("/api/store/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: product.id,
            productSlug: product.slug,
            customerName: name.trim(),
            customerEmail: email.trim(),
            customerPhone: phone.trim(),
            customerNote: note.trim(),
          }),
        });
        const data = (await res.json()) as { error?: string; url?: string; orderId?: string };
        if (!res.ok || !data.url) {
          setError(data.error || "สร้างลิงก์ชำระเงินไม่สำเร็จ");
          return;
        }
        // Stripe Hosted Checkout — full redirect (no popup)
        window.location.href = data.url;
        return;
      }

      const res = await fetch("/api/store/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          productSlug: product.slug,
          productName: product.name,
          productPrice: product.price,
          isFree: product.isFree,
          customerName: name.trim(),
          customerEmail: email.trim(),
          customerPhone: phone.trim(),
          customerNote: note.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string; orderId?: string };
      if (!res.ok) {
        setError(data.error || "ส่งคำสั่งซื้อไม่สำเร็จ");
        return;
      }
      setDoneOrderId(data.orderId || "ok");
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ กรุณาลองอีกครั้ง");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      title={isPaidCheckout ? "Guest Checkout · Stripe" : "ยืนยันรับสินค้า"}
      size="lg"
      tone="dark"
    >
      {doneOrderId ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            รับคำสั่งซื้อแล้ว{doneOrderId !== "ok" ? ` (รหัส ${doneOrderId.slice(0, 8)}…)` : ""} —
            ทีมงานได้รับแจ้งเตือนแล้วและจะติดต่อกลับเพื่อส่งไฟล์ให้คุณ
          </div>
          <p className="text-sm text-white/60">
            สินค้า: <span className="font-semibold text-white">{product.name}</span>
            {" · "}
            <span className="text-emerald-300">{formatStorePrice(product.price, product.isFree)}</span>
          </p>
          <div className="flex justify-end">
            <Button type="button" onClick={resetAndClose}>
              ปิดหน้าต่าง
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/65">
            <div className="font-semibold text-white">{product.name}</div>
            <div className="mt-1">
              ยอดชำระ:{" "}
              <span className="font-bold text-emerald-300">
                {formatStorePrice(product.price, product.isFree)}
              </span>
            </div>
            <p className="mt-2 text-xs text-white/40">
              {isPaidCheckout
                ? "ไม่ต้องสมัครสมาชิก — กดชำระเงินแล้วไปหน้า Stripe Checkout หลังจ่ายสำเร็จจะกลับมาที่ /success พร้อมปุ่มดาวน์โหลดไฟล์ทันที"
                : "สินค้าฟรี — กดยืนยันแล้วระบบจะบันทึกออเดอร์และแจ้งเตือนแอดมิน"}
            </p>
          </div>

          <div>
            <label className={darkLabel}>ชื่อ-นามสกุล *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={darkInput}
              disabled={submitting}
              placeholder="ชื่อผู้สั่งซื้อ"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={darkLabel}>เบอร์โทร *</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={darkInput}
                disabled={submitting}
                placeholder="08x-xxx-xxxx"
              />
            </div>
            <div>
              <label className={darkLabel}>อีเมล (ไม่บังคับ)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={darkInput}
                disabled={submitting}
                placeholder="ถ้ามี — Stripe ใช้เป็นใบเสร็จ"
              />
            </div>
          </div>
          <div>
            <label className={darkLabel}>หมายเหตุถึงร้านค้า</label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className={darkInput}
              disabled={submitting}
              placeholder="เช่น ต้องการใบกำกับภาษี / ช่วงเวลาที่สะดวกให้ติดต่อ"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              className="!bg-white/5 !text-white/70 hover:!bg-white/10"
              onClick={resetAndClose}
              disabled={submitting}
            >
              ยกเลิก
            </Button>
            <Button type="submit" className="!bg-brand-blue hover:!bg-brand-blue-light" disabled={submitting}>
              {submitting
                ? isPaidCheckout
                  ? "กำลังเปิด Stripe..."
                  : "กำลังส่ง..."
                : isPaidCheckout
                  ? "ชำระเงินด้วย Stripe"
                  : "ยืนยันรับสินค้า"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
