"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "./Modal";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { ImageUploader } from "./ImageUploader";
import { ImageListUploader } from "./ImageListUploader";
import { FileLinkField } from "./FileLinkField";
import { RichTextArea } from "./RichTextArea";
import { fieldInputClass, fieldLabelClass } from "./formStyles";
import { isDuplicateStoreSlugError } from "@/lib/storeApi";
import { slugify, cn } from "@/lib/utils";
import {
  EMPTY_ITEM_COUNTERS,
  STORE_PLATFORMS,
  STORE_PRODUCT_CATEGORIES,
  STORE_TAG_SUGGESTIONS,
  linesToText,
  parseLines,
  type StorePlatformId,
  type StoreProduct,
  type StoreProductCategory,
  type StoreProductInput,
} from "@/lib/storeTypes";

interface StoreProductFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: StoreProductInput) => void | Promise<void>;
  initialData?: StoreProduct | null;
  isSlugTaken: (slug: string, excludeId?: string) => boolean;
}

type FormState = Omit<
  StoreProductInput,
  "highlights" | "features" | "techStack" | "tags" | "currency"
> & {
  highlightsText: string;
  featuresText: string;
  techStackText: string;
  tagsText: string;
};

const EMPTY_FORM: FormState = {
  slug: "",
  name: "",
  category: "web_app",
  authorName: "",
  authorContactUrl: "",
  price: 0,
  isFree: false,
  shortIntro: "",
  highlightsText: "",
  advantages: "",
  itemCounters: { ...EMPTY_ITEM_COUNTERS },
  featuresText: "",
  techStackText: "",
  platforms: ["web"],
  version: "1.0",
  thumbnailUrl: "",
  screenshotUrls: [],
  tagsText: "",
  instructions: "",
  license: "",
  sourceFileUrl: "",
  liveDemoUrl: "",
  published: true,
};

function toFormState(product: StoreProduct): FormState {
  return {
    slug: product.slug,
    name: product.name,
    category: product.category,
    authorName: product.authorName,
    authorContactUrl: product.authorContactUrl ?? "",
    price: product.price,
    isFree: product.isFree,
    shortIntro: product.shortIntro,
    highlightsText: linesToText(product.highlights),
    advantages: product.advantages,
    itemCounters: { ...product.itemCounters },
    featuresText: linesToText(product.features),
    techStackText: linesToText(product.techStack),
    platforms: [...product.platforms],
    version: product.version,
    thumbnailUrl: product.thumbnailUrl,
    screenshotUrls: [...product.screenshotUrls],
    tagsText: product.tags.join(", "),
    instructions: product.instructions,
    license: product.license,
    sourceFileUrl: product.sourceFileUrl,
    liveDemoUrl: product.liveDemoUrl,
    published: product.published,
  };
}

function parseTags(text: string): string[] {
  return text
    .split(/[,|\n]/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function toSaveErrorMessage(error: unknown): string {
  if (isDuplicateStoreSlugError(error)) {
    return "Slug นี้ถูกใช้กับสินค้าอื่นแล้ว กรุณาเปลี่ยนเป็นค่าอื่น";
  }
  if (error instanceof Error && error.message) return error.message;
  if (error && typeof error === "object" && "message" in error) {
    const message = String((error as { message?: unknown }).message ?? "");
    if (message) return message;
  }
  return "บันทึกสินค้าไม่สำเร็จ กรุณาลองอีกครั้ง";
}

export function StoreProductFormModal({
  open,
  onClose,
  onSubmit,
  initialData,
  isSlugTaken,
}: StoreProductFormModalProps) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [slugEdited, setSlugEdited] = useState(false);
  const [slugError, setSlugError] = useState<string | null>(null);
  const [thumbError, setThumbError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSlugError(null);
    setThumbError(null);
    setFormError(null);
    setSubmitting(false);
    setSlugEdited(Boolean(initialData));
    setForm(initialData ? toFormState(initialData) : EMPTY_FORM);
  }, [open, initialData]);

  const togglePlatform = (platform: StorePlatformId) => {
    setForm((f) => {
      const exists = f.platforms.includes(platform);
      return {
        ...f,
        platforms: exists ? f.platforms.filter((p) => p !== platform) : [...f.platforms, platform],
      };
    });
  };

  const addSuggestedTag = (tag: string) => {
    const current = parseTags(form.tagsText);
    if (current.some((t) => t.toLowerCase() === tag.toLowerCase())) return;
    setForm((f) => ({
      ...f,
      tagsText: current.length ? `${f.tagsText.replace(/,\s*$/, "")}, ${tag}` : tag,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSlugError(null);

    if (!form.name.trim() || !form.shortIntro.trim() || !form.authorName.trim()) {
      setFormError("กรุณากรอกชื่อสินค้า ผู้สร้าง และคำแนะนำสั้นให้ครบ");
      return;
    }
    if (!form.thumbnailUrl) {
      setThumbError("กรุณาอัปโหลด Thumbnail / รูปปกก่อนบันทึก");
      return;
    }
    setThumbError(null);

    const slug = form.slug.trim() || slugify(form.name);
    if (isSlugTaken(slug, initialData?.id)) {
      setSlugError("Slug นี้ถูกใช้กับสินค้าอื่นแล้ว กรุณาเปลี่ยนเป็นค่าอื่น");
      return;
    }

    const payload: StoreProductInput = {
      slug,
      name: form.name.trim(),
      category: form.category,
      authorName: form.authorName.trim(),
      authorContactUrl: form.authorContactUrl.trim(),
      price: form.isFree ? 0 : Math.max(0, Number(form.price) || 0),
      isFree: form.isFree,
      currency: "THB",
      shortIntro: form.shortIntro.trim(),
      highlights: parseLines(form.highlightsText),
      advantages: form.advantages.trim(),
      itemCounters: form.itemCounters,
      features: parseLines(form.featuresText),
      techStack: parseLines(form.techStackText),
      platforms: form.platforms,
      version: form.version.trim() || "1.0",
      thumbnailUrl: form.thumbnailUrl,
      screenshotUrls: form.screenshotUrls,
      tags: parseTags(form.tagsText),
      instructions: form.instructions,
      license: form.license,
      sourceFileUrl: form.sourceFileUrl.trim(),
      liveDemoUrl: form.liveDemoUrl.trim(),
      published: form.published,
    };

    setSubmitting(true);
    try {
      await onSubmit(payload);
      onClose();
    } catch (error) {
      const message = toSaveErrorMessage(error);
      if (isDuplicateStoreSlugError(error)) setSlugError(message);
      else setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialData ? "แก้ไขสินค้า Digital Store" : "เพิ่มสินค้า Digital Store"}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-8">
        <section className="space-y-4">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">1. ข้อมูลพื้นฐาน</h4>
          <div>
            <label className={fieldLabelClass}>ชื่อสินค้า *</label>
            <input
              required
              value={form.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm((f) => ({ ...f, name, slug: slugEdited ? f.slug : slugify(name) }));
              }}
              className={fieldInputClass}
              placeholder="เช่น Huber Eats: Food Delivery App UI Kit"
              disabled={submitting}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={fieldLabelClass}>หมวดหมู่ / ประเภท *</label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as StoreProductCategory }))}
                className={fieldInputClass}
                disabled={submitting}
              >
                {STORE_PRODUCT_CATEGORIES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={fieldLabelClass}>ผู้สร้าง / Author *</label>
              <input
                required
                value={form.authorName}
                onChange={(e) => setForm((f) => ({ ...f, authorName: e.target.value }))}
                className={fieldInputClass}
                placeholder="เช่น BuilderKing"
                disabled={submitting}
              />
            </div>
          </div>
          <div>
            <label className={fieldLabelClass} htmlFor="store-author-line-id">
              LINE ID
            </label>
            <input
              id="store-author-line-id"
              name="authorContactUrl"
              value={form.authorContactUrl}
              onChange={(e) => setForm((f) => ({ ...f, authorContactUrl: e.target.value }))}
              className={fieldInputClass}
              placeholder="เช่น @dechasawat หรือ https://line.me/ti/p/@dechasawat"
              autoComplete="off"
              disabled={submitting}
            />
            <p className="mt-1.5 text-xs text-ink-faint">
              บันทึกลงฟิลด์ author_contact_url — แสดงเป็นปุ่ม &quot;ติดต่อผู้สร้าง&quot; ในหน้ารายละเอียดสินค้า
              (ใส่ LINE ID เช่น @xxx หรือลิงก์ LINE เต็มได้)
            </p>
          </div>
          <div>
            <label className={fieldLabelClass}>Slug (ลิงก์สินค้า)</label>
            <input
              value={form.slug}
              onChange={(e) => {
                setSlugEdited(true);
                setSlugError(null);
                setForm((f) => ({ ...f, slug: slugify(e.target.value) }));
              }}
              className={fieldInputClass}
              placeholder="auto-from-product-name"
              disabled={submitting}
            />
            <p className="mt-1.5 text-xs text-ink-faint">หน้าเว็บ: /store/{form.slug || "..."}</p>
            {slugError && <p className="mt-1.5 text-xs text-red-500">{slugError}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={fieldLabelClass}>ราคา (บาท)</label>
              <input
                type="number"
                min={0}
                step={1}
                value={form.isFree ? 0 : form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) || 0, isFree: false }))}
                className={fieldInputClass}
                disabled={submitting || form.isFree}
              />
            </div>
            <div className="flex items-end pb-1">
              <div className="flex w-full items-center gap-3 rounded-xl border border-ink/10 bg-surface-off px-4 py-2.5">
                <Switch
                  checked={form.isFree}
                  onChange={(v) => setForm((f) => ({ ...f, isFree: v, price: v ? 0 : f.price }))}
                  label="Toggle free"
                />
                <span className="text-sm font-medium text-ink">ตั้งเป็นฟรี (Free)</span>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">2. คำอธิบาย</h4>
          <div>
            <label className={fieldLabelClass}>Short Introduction *</label>
            <textarea
              required
              rows={3}
              value={form.shortIntro}
              onChange={(e) => setForm((f) => ({ ...f, shortIntro: e.target.value }))}
              className={fieldInputClass}
              placeholder="สรุปสั้น ๆ ว่าสินค้านี้คืออะไร และช่วยอะไรได้บ้าง"
              disabled={submitting}
            />
          </div>
          <div>
            <label className={fieldLabelClass}>Highlights (หนึ่งบรรทัดต่อ 1 ข้อ)</label>
            <textarea
              rows={4}
              value={form.highlightsText}
              onChange={(e) => setForm((f) => ({ ...f, highlightsText: e.target.value }))}
              className={fieldInputClass}
              placeholder={"Optimal UI/UX\nComponent-Based Design\nReady-to-customize"}
              disabled={submitting}
            />
          </div>
          <div>
            <label className={fieldLabelClass}>Advantages — ทำไมต้องเลือกสินค้านี้</label>
            <RichTextArea
              rows={5}
              value={form.advantages}
              onChange={(advantages) => setForm((f) => ({ ...f, advantages }))}
              placeholder="อธิบายว่าช่วยประหยัดเวลา / ลดขั้นตอนอย่างไร..."
            />
          </div>
        </section>

        <section className="space-y-4">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">3. รายละเอียดเทคนิค & Stats</h4>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {(
              [
                ["appState", "App State"],
                ["components", "Components"],
                ["customFunctions", "Custom Functions"],
                ["dataTypes", "Data Types"],
                ["pages", "Pages"],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className={fieldLabelClass}>{label}</label>
                <input
                  type="number"
                  min={0}
                  value={form.itemCounters[key]}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      itemCounters: { ...f.itemCounters, [key]: Number(e.target.value) || 0 },
                    }))
                  }
                  className={fieldInputClass}
                  disabled={submitting}
                />
              </div>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={fieldLabelClass}>Features (หนึ่งบรรทัดต่อ 1 ข้อ)</label>
              <textarea
                rows={4}
                value={form.featuresText}
                onChange={(e) => setForm((f) => ({ ...f, featuresText: e.target.value }))}
                className={fieldInputClass}
                placeholder={"Firebase Storage\nAnimation\nAuth ready"}
                disabled={submitting}
              />
            </div>
            <div>
              <label className={fieldLabelClass}>Tech Stack (หนึ่งบรรทัดต่อ 1 ข้อ)</label>
              <textarea
                rows={4}
                value={form.techStackText}
                onChange={(e) => setForm((f) => ({ ...f, techStackText: e.target.value }))}
                className={fieldInputClass}
                placeholder={"FlutterFlow\nSupabase\nStripe"}
                disabled={submitting}
              />
            </div>
          </div>
          <div>
            <label className={fieldLabelClass}>Supported Platforms</label>
            <div className="mt-1 flex flex-wrap gap-2">
              {STORE_PLATFORMS.map((platform) => {
                const active = form.platforms.includes(platform.id);
                return (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={() => togglePlatform(platform.id)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-sm font-medium transition",
                      active
                        ? "bg-brand-gradient text-white"
                        : "border border-ink/10 bg-white text-ink-soft hover:border-brand-blue/30"
                    )}
                  >
                    {platform.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="max-w-xs">
            <label className={fieldLabelClass}>Current Version</label>
            <input
              value={form.version}
              onChange={(e) => setForm((f) => ({ ...f, version: e.target.value }))}
              className={fieldInputClass}
              placeholder="1.0"
              disabled={submitting}
            />
          </div>
        </section>

        <section className="space-y-4">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">4. Media & Screenshots</h4>
          <div>
            <ImageUploader
              value={form.thumbnailUrl}
              onChange={(url) => {
                setThumbError(null);
                setForm((f) => ({ ...f, thumbnailUrl: url }));
              }}
              folder="store/thumbnails"
              label="Thumbnail / Main Preview *"
              helperText="รูปใหญ่ที่แสดงในการ์ดหน้าร้าน"
            />
            {thumbError && <p className="mt-1.5 text-xs text-red-500">{thumbError}</p>}
          </div>
          <ImageListUploader
            values={form.screenshotUrls}
            onChange={(screenshotUrls) => setForm((f) => ({ ...f, screenshotUrls }))}
            folder="store/screenshots"
            addLabel="เพิ่ม Screenshot"
            helperText="อัปโหลดหลายรูปสำหรับแกลเลอรีในหน้ารายละเอียด"
          />
        </section>

        <section className="space-y-4">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">5. Tags & Sub-categories</h4>
          <div>
            <label className={fieldLabelClass}>Tags (คั่นด้วยเครื่องหมายจุลภาค)</label>
            <input
              value={form.tagsText}
              onChange={(e) => setForm((f) => ({ ...f, tagsText: e.target.value }))}
              className={fieldInputClass}
              placeholder="Animation, UI Kit, Business"
              disabled={submitting}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {STORE_TAG_SUGGESTIONS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => addSuggestedTag(tag)}
                  className="rounded-full border border-ink/10 px-2.5 py-1 text-xs text-ink-soft transition hover:border-brand-blue/40 hover:text-brand-blue"
                >
                  + {tag}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">6. Instructions & License</h4>
          <div>
            <label className={fieldLabelClass}>Instructions — คู่มือติดตั้ง/ใช้งาน</label>
            <RichTextArea
              rows={6}
              value={form.instructions}
              onChange={(instructions) => setForm((f) => ({ ...f, instructions }))}
              placeholder="ขั้นตอนติดตั้งและวิธีใช้งาน..."
            />
          </div>
          <div>
            <label className={fieldLabelClass}>License — เงื่อนไขการใช้ซอร์สโค้ด</label>
            <RichTextArea
              rows={4}
              value={form.license}
              onChange={(license) => setForm((f) => ({ ...f, license }))}
              placeholder="เช่น Personal use / Commercial license..."
            />
          </div>
        </section>

        <section className="space-y-4">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">7. File Delivery & Access</h4>
          <FileLinkField
            value={form.sourceFileUrl}
            onChange={(sourceFileUrl) => setForm((f) => ({ ...f, sourceFileUrl }))}
            helperText="หลังมีระบบชำระเงิน จะปลดล็อกให้เฉพาะลูกค้าที่จ่ายแล้ว — ตอนนี้เก็บลิงก์ไว้ในแอดมินได้ก่อน"
          />
          <div>
            <label className={fieldLabelClass}>Live Demo URL (ปุ่ม Test Live / Launch PWA)</label>
            <input
              value={form.liveDemoUrl}
              onChange={(e) => setForm((f) => ({ ...f, liveDemoUrl: e.target.value }))}
              className={fieldInputClass}
              placeholder="https://..."
              disabled={submitting}
            />
          </div>
        </section>

        <div className="flex items-center gap-4 rounded-xl border border-ink/10 bg-surface-off p-4">
          <Switch
            checked={form.published}
            onChange={(v) => setForm((f) => ({ ...f, published: v }))}
            label="Toggle published"
          />
          <div>
            <div className="text-sm font-medium text-ink">
              {form.published ? "เผยแพร่บนหน้าร้าน" : "แบบร่าง (ไม่แสดงบน /store)"}
            </div>
            <div className="text-xs text-ink-faint">ปิดไว้เพื่อเตรียมข้อมูลก่อนเปิดขาย</div>
          </div>
        </div>

        {formError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={submitting}>
            ยกเลิก
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "กำลังบันทึก..." : initialData ? "บันทึกการแก้ไข" : "เพิ่มสินค้า"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
