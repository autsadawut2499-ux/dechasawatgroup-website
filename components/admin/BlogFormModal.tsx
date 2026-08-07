"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "./Modal";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { ImageUploader } from "./ImageUploader";
import { RichTextArea } from "./RichTextArea";
import { fieldLabelClass, fieldInputClass } from "./formStyles";
import { isDuplicateSlugError } from "@/lib/blogApi";
import { slugify } from "@/lib/utils";
import type { BlogPost } from "@/lib/types";

interface BlogFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<BlogPost, "id" | "createdAt">) => void | Promise<void>;
  initialData?: BlogPost | null;
  /** Called before submit to check the slug isn't already used by another post. */
  isSlugTaken: (slug: string, excludeId?: string) => boolean;
}

const EMPTY_FORM = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImageUrl: "",
  featuredImageUrl: "",
  published: true,
};

function toSaveErrorMessage(error: unknown): string {
  if (isDuplicateSlugError(error)) {
    return "Slug นี้ถูกใช้กับบทความอื่นแล้ว กรุณาเปลี่ยนเป็นค่าอื่น";
  }
  if (error && typeof error === "object") {
    const err = error as { message?: string; code?: string };
    if (err.message) return err.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return "บันทึกบทความไม่สำเร็จ กรุณาลองอีกครั้ง";
}

export function BlogFormModal({ open, onClose, onSubmit, initialData, isSlugTaken }: BlogFormModalProps) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugEdited, setSlugEdited] = useState(false);
  const [slugError, setSlugError] = useState<string | null>(null);
  const [coverError, setCoverError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setSlugError(null);
      setCoverError(null);
      setFormError(null);
      setSubmitting(false);
      setSlugEdited(Boolean(initialData));
      setForm(
        initialData
          ? {
              title: initialData.title,
              slug: initialData.slug,
              excerpt: initialData.excerpt,
              content: initialData.content,
              coverImageUrl: initialData.coverImageUrl,
              featuredImageUrl: initialData.featuredImageUrl,
              published: initialData.published,
            }
          : EMPTY_FORM
      );
    }
  }, [open, initialData]);

  const handleTitleChange = (title: string) => {
    setForm((f) => ({ ...f, title, slug: slugEdited ? f.slug : slugify(title) }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSlugError(null);

    if (!form.title.trim() || !form.excerpt.trim() || !form.content.trim()) {
      setFormError("กรุณากรอกชื่อบทความ คำอธิบายสั้น และเนื้อหาให้ครบ");
      return;
    }

    if (!form.coverImageUrl) {
      setCoverError("กรุณาอัปโหลดรูปหน้าปกก่อนบันทึก (ไฟล์รูปไม่เกิน 5MB)");
      return;
    }
    setCoverError(null);

    const slug = form.slug.trim() || slugify(form.title);
    if (isSlugTaken(slug, initialData?.id)) {
      setSlugError("Slug นี้ถูกใช้กับบทความอื่นแล้ว กรุณาเปลี่ยนเป็นค่าอื่น");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        title: form.title.trim(),
        excerpt: form.excerpt.trim(),
        slug,
        featuredImageUrl: form.featuredImageUrl || form.coverImageUrl,
      });
      onClose();
    } catch (error) {
      const message = toSaveErrorMessage(error);
      if (isDuplicateSlugError(error)) {
        setSlugError(message);
      } else {
        setFormError(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={initialData ? "แก้ไขบทความ" : "เพิ่มบทความใหม่"}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className={fieldLabelClass}>ชื่อบทความ</label>
          <input
            required
            value={form.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className={fieldInputClass}
            placeholder="เช่น 5 เทคนิคเลือกทำเว็บไซต์ให้ธุรกิจโตไว"
            disabled={submitting}
          />
        </div>

        <div>
          <label className={fieldLabelClass}>Slug (ลิงก์บทความ)</label>
          <input
            value={form.slug}
            onChange={(e) => {
              setSlugEdited(true);
              setSlugError(null);
              setForm((f) => ({ ...f, slug: slugify(e.target.value) }));
            }}
            className={fieldInputClass}
            placeholder="auto-generated-from-title"
            disabled={submitting}
          />
          <p className="mt-1.5 text-xs text-ink-faint">
            หน้าเว็บจะแสดงที่ /blog/{form.slug || "..."} — สร้างอัตโนมัติจากชื่อบทความ แก้ไขเองได้
          </p>
          {slugError && <p className="mt-1.5 text-xs text-red-500">{slugError}</p>}
        </div>

        <div>
          <label className={fieldLabelClass}>คำอธิบายสั้น (แสดงในหน้ารายการบทความ)</label>
          <textarea
            required
            rows={2}
            value={form.excerpt}
            onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
            className={fieldInputClass}
            placeholder="สรุปเนื้อหาบทความสั้น ๆ 1-2 บรรทัด..."
            disabled={submitting}
          />
        </div>

        <div>
          <ImageUploader
            value={form.coverImageUrl}
            onChange={(url) => {
              setCoverError(null);
              setForm((f) => ({ ...f, coverImageUrl: url }));
            }}
            folder="blog/covers"
            label="รูปหน้าปก (แสดงในหน้ารายการบทความ) *"
            helperText="จำเป็นต้องมี — อัปโหลดรูปจากคอมพิวเตอร์ (ไม่เกิน 5MB) ระบบจะอัปโหลดขึ้น Supabase Storage ให้อัตโนมัติ"
          />
          {coverError && <p className="mt-1.5 text-xs text-red-500">{coverError}</p>}
        </div>

        <ImageUploader
          value={form.featuredImageUrl}
          onChange={(url) => setForm((f) => ({ ...f, featuredImageUrl: url }))}
          folder="blog/featured"
          label="รูปภาพขนาดใหญ่ (แสดงด้านบนหน้ารายละเอียดบทความ)"
          helperText="เว้นว่างได้ — ถ้าไม่อัปโหลด ระบบจะใช้รูปหน้าปกแทน"
        />

        <div>
          <label className={fieldLabelClass}>เนื้อหาบทความแบบเต็ม</label>
          <RichTextArea
            required
            rows={10}
            value={form.content}
            onChange={(content) => setForm((f) => ({ ...f, content }))}
            placeholder="เขียนเนื้อหาบทความแบบเต็มที่นี่... (เว้นบรรทัดว่างเพื่อแบ่งพารากราฟ)"
          />
          <p className="mt-1.5 text-xs text-ink-faint">
            เลือกข้อความแล้วกดปุ่ม <strong className="font-semibold">B</strong> หรือ <em>I</em> ด้านบนเพื่อทำตัวหนา/ตัวเอียง —
            ระบบจะแสดงผลจริงบนหน้าเว็บบทความ
          </p>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-ink/10 bg-surface-off p-4">
          <Switch
            checked={form.published}
            onChange={(v) => setForm((f) => ({ ...f, published: v }))}
            label="Toggle published"
          />
          <div>
            <div className="text-sm font-medium text-ink">
              {form.published ? "เผยแพร่แล้ว" : "แบบร่าง (ไม่แสดงบนหน้าเว็บ)"}
            </div>
            <div className="text-xs text-ink-faint">
              ปิดไว้เพื่อเขียนร่างบทความก่อน แล้วค่อยเปิดเผยแพร่เมื่อพร้อม
            </div>
          </div>
        </div>

        {formError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={submitting}>
            ยกเลิก
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "กำลังบันทึก..." : initialData ? "บันทึกการแก้ไข" : "เพิ่มบทความ"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
