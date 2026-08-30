"use client";

import { FormEvent, useEffect, useState } from "react";
import { Loader2, Upload, ImageIcon, CheckCircle2, XCircle, Plus } from "lucide-react";

interface Template {
  id: string;
  title: string;
  category: string | null;
  thumbnail_url: string | null;
  price: number;
  status: string;
  is_public: boolean;
}

const CATEGORIES = ["ร้านอาหาร", "บริการ", "อีคอมเมิร์ซ", "พอร์ตโฟลิโอ", "อื่นๆ"];

export default function AdminTemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedFiles, setSelectedFiles] = useState<Record<string, File | null>>({});
  const [uploading, setUploading] = useState<Record<string, boolean>>({});
  const [messages, setMessages] = useState<Record<string, string | null>>({});

  const [newTemplate, setNewTemplate] = useState({
    title: "",
    category: "",
    price: 0,
    status: "draft",
    is_public: false,
    description: "",
  });
  const [newFile, setNewFile] = useState<File | null>(null);
  const [newPreview, setNewPreview] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newMessage, setNewMessage] = useState<string | null>(null);

  const loadTemplates = () => {
    fetch("/api/admin/templates")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "โหลดเทมเพลตไม่สำเร็จ");
        setTemplates(data.templates || []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "โหลดไม่สำเร็จ"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const handleSelect = (template: Template, file: File | null) => {
    setMessages((m) => ({ ...m, [template.id]: null }));
    setSelectedFiles((f) => ({ ...f, [template.id]: file }));
  };

  const uploadImage = async (templateId: string, file: File) => {
    const form = new FormData();
    form.append("image", file);

    const res = await fetch(`/api/templates/${templateId}/image`, {
      method: "POST",
      body: form,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "อัปโหลดล้มเหลว");
    return data.thumbnail_url as string;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>, template: Template) => {
    e.preventDefault();
    const file = selectedFiles[template.id];
    if (!file) return;

    setUploading((u) => ({ ...u, [template.id]: true }));
    setMessages((m) => ({ ...m, [template.id]: null }));

    try {
      const thumbnailUrl = await uploadImage(template.id, file);
      setTemplates((prev) =>
        prev.map((t) => (t.id === template.id ? { ...t, thumbnail_url: thumbnailUrl } : t))
      );
      setSelectedFiles((f) => ({ ...f, [template.id]: null }));
      setMessages((m) => ({ ...m, [template.id]: "อัปโหลดสำเร็จ" }));
    } catch (err) {
      const message = err instanceof Error ? err.message : "อัปโหลดล้มเหลว";
      setMessages((m) => ({ ...m, [template.id]: message }));
    } finally {
      setUploading((u) => ({ ...u, [template.id]: false }));
    }
  };

  const handleNewFileChange = (file: File | null) => {
    setNewFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => setNewPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setNewPreview(null);
    }
    setNewMessage(null);
  };

  const handleCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newTemplate.title.trim()) return;

    setCreating(true);
    setNewMessage(null);

    try {
      const res = await fetch("/api/admin/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTemplate.title,
          category: newTemplate.category,
          price: newTemplate.price,
          status: newTemplate.status,
          is_public: newTemplate.is_public,
          description: newTemplate.description,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "สร้างเทมเพลตล้มเหลว");

      if (newFile) {
        await uploadImage(data.id, newFile);
      }

      setNewTemplate({
        title: "",
        category: "",
        price: 0,
        status: "draft",
        is_public: false,
        description: "",
      });
      setNewFile(null);
      setNewPreview(null);
      setNewMessage("สร้างเทมเพลตและอัปโหลดภาพสำเร็จ");
      loadTemplates();
    } catch (err) {
      const message = err instanceof Error ? err.message : "สร้างเทมเพลตล้มเหลว";
      setNewMessage(message);
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand-blue" />
      </div>
    );
  }

  if (error) {
    return <p className="text-red-500">{error}</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink">จัดการเทมเพลต</h1>
        <p className="mt-1 text-sm text-ink-soft">
          สร้างเทมเพลตใหม่และอัปโหลด Thumbnail สำหรับเทมเพลตแต่ละอัน
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="overflow-hidden rounded-xl border border-ink/5 bg-white p-6 shadow-soft"
      >
        <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
          <Plus className="h-5 w-5" />
          เพิ่มเทมเพลตใหม่
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink-soft">ชื่อเทมเพลต</label>
            <input
              required
              value={newTemplate.title}
              onChange={(e) => setNewTemplate({ ...newTemplate, title: e.target.value })}
              className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink-soft">หมวดหมู่</label>
            <select
              value={newTemplate.category}
              onChange={(e) => setNewTemplate({ ...newTemplate, category: e.target.value })}
              className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
            >
              <option value="">ไม่เลือกหมวดหมู่</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink-soft">ราคา (THB)</label>
            <input
              type="number"
              min={0}
              value={newTemplate.price}
              onChange={(e) => setNewTemplate({ ...newTemplate, price: Number(e.target.value) })}
              className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink-soft">สถานะ</label>
            <select
              value={newTemplate.status}
              onChange={(e) => setNewTemplate({ ...newTemplate, status: e.target.value })}
              className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-1">
            <input
              type="checkbox"
              id="is_public"
              checked={newTemplate.is_public}
              onChange={(e) => setNewTemplate({ ...newTemplate, is_public: e.target.checked })}
              className="h-4 w-4 rounded border-ink/20 text-brand-blue"
            />
            <label htmlFor="is_public" className="text-sm text-ink-soft">
              แสดงต่อสาธารณะ
            </label>
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="mb-1 block text-sm font-medium text-ink-soft">คำอธิบาย</label>
            <textarea
              value={newTemplate.description}
              onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
              rows={2}
              className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
            />
          </div>
        </div>

        <div className="mt-4 sm:flex sm:items-end sm:gap-4">
          <div className="flex-1">
            <label className="mb-1 block text-sm font-medium text-ink-soft">ภาพ Thumbnail</label>
            <input
              type="file"
              name="image"
              accept="image/*"
              onChange={(e) => handleNewFileChange(e.target.files?.[0] || null)}
              className="block w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink file:mr-3 file:rounded file:border-0 file:bg-brand-blue file:px-3 file:py-1 file:text-sm file:font-medium file:text-white"
            />
          </div>
          <button
            type="submit"
            disabled={creating || !newTemplate.title.trim()}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-gradient py-2.5 text-sm font-semibold text-white shadow-card transition hover:shadow-card-lg disabled:cursor-not-allowed disabled:opacity-60 sm:mt-0 sm:w-auto sm:px-8"
          >
            {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {creating ? "กำลังสร้าง..." : "สร้างและอัปโหลด"}
          </button>
        </div>

        {newPreview && (
          <div className="mt-4 h-40 w-full max-w-xs overflow-hidden rounded-lg bg-slate-100">
            <img src={newPreview} alt="Preview" className="h-full w-full object-cover" />
          </div>
        )}

        {newMessage && (
          <div
            className={`mt-4 flex items-center gap-1 text-sm ${
              newMessage === "สร้างเทมเพลตและอัปโหลดภาพสำเร็จ" ? "text-emerald-600" : "text-red-500"
            }`}
          >
            {newMessage === "สร้างเทมเพลตและอัปโหลดภาพสำเร็จ" ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
            {newMessage}
          </div>
        )}
      </form>

      <div>
        <h2 className="text-lg font-semibold text-ink">เทมเพลตทั้งหมด</h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((t) => (
            <form
              key={t.id}
              onSubmit={(e) => handleSubmit(e, t)}
              className="overflow-hidden rounded-xl border border-ink/5 bg-white p-4 shadow-soft"
            >
              <div className="relative h-40 w-full overflow-hidden rounded-lg bg-slate-100">
                {t.thumbnail_url ? (
                  <img
                    src={t.thumbnail_url}
                    alt={t.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-300">
                    <ImageIcon className="h-10 w-10" />
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-1">
                <h3 className="font-semibold text-ink">{t.title}</h3>
                <p className="text-xs text-ink-soft">
                  {t.category || "ไม่มีหมวดหมู่"} · {t.status} · {t.is_public ? "Public" : "Private"} ·{" "}
                  {t.price > 0 ? `฿${t.price}` : "ฟรี"}
                </p>
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink-soft">
                    เปลี่ยนภาพ Thumbnail
                  </label>
                  <input
                    type="file"
                    name="image"
                    accept="image/*"
                    onChange={(e) => handleSelect(t, e.target.files?.[0] || null)}
                    className="block w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink file:mr-3 file:rounded file:border-0 file:bg-brand-blue file:px-3 file:py-1 file:text-sm file:font-medium file:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!selectedFiles[t.id] || uploading[t.id]}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-gradient py-2.5 text-sm font-semibold text-white shadow-card transition hover:shadow-card-lg disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {uploading[t.id] ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  {uploading[t.id] ? "กำลังอัปโหลด..." : "อัปโหลด Thumbnail"}
                </button>

                {messages[t.id] && (
                  <div
                    className={`flex items-center gap-1 text-xs ${
                      messages[t.id] === "อัปโหลดสำเร็จ" ? "text-emerald-600" : "text-red-500"
                    }`}
                  >
                    {messages[t.id] === "อัปโหลดสำเร็จ" ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" />
                    )}
                    {messages[t.id]}
                  </div>
                )}
              </div>
            </form>
          ))}
        </div>

        {templates.length === 0 && (
          <p className="mt-4 rounded-xl border border-ink/5 bg-white p-8 text-center text-ink-soft shadow-soft">
            ยังไม่มีเทมเพลต ใช้ฟอร์มด้านบนเพื่อสร้างและอัปโหลดภาพใหม่
          </p>
        )}
      </div>
    </div>
  );
}
