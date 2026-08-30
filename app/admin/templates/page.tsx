"use client";

import { useEffect, useState } from "react";
import { Loader2, Upload, ImageIcon, CheckCircle2, XCircle } from "lucide-react";

interface Template {
  id: string;
  title: string;
  category: string | null;
  thumbnail_url: string | null;
  price: number;
  status: string;
  is_public: boolean;
}

export default function AdminTemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState<Record<string, boolean>>({});
  const [messages, setMessages] = useState<Record<string, string | null>>({});

  useEffect(() => {
    fetch("/api/admin/templates")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "โหลดเทมเพลตไม่สำเร็จ");
        setTemplates(data.templates || []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "โหลดไม่สำเร็จ"))
      .finally(() => setLoading(false));
  }, []);

  const handleFileChange = async (template: Template, file: File | null) => {
    if (!file) return;

    setUploading((u) => ({ ...u, [template.id]: true }));
    setMessages((m) => ({ ...m, [template.id]: null }));

    const form = new FormData();
    form.append("image", file);

    try {
      const res = await fetch(`/api/templates/${template.id}/image`, {
        method: "POST",
        body: form,
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "อัปโหลดล้มเหลว");

      setTemplates((prev) =>
        prev.map((t) =>
          t.id === template.id ? { ...t, thumbnail_url: data.thumbnail_url } : t
        )
      );
      setMessages((m) => ({ ...m, [template.id]: "อัปโหลดสำเร็จ" }));
    } catch (err) {
      const message = err instanceof Error ? err.message : "อัปโหลดล้มเหลว";
      setMessages((m) => ({ ...m, [template.id]: message }));
    } finally {
      setUploading((u) => ({ ...u, [template.id]: false }));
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
    <div>
      <h1 className="text-2xl font-bold text-ink">จัดการเทมเพลต</h1>
      <p className="mt-1 text-sm text-ink-soft">
        อัปโหลดภาพ Thumbnail สำหรับแต่ละเทมเพลตได้จากทีนี่
      </p>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((t) => (
          <div
            key={t.id}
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
                {t.category || "ไม่มีหมวดหมู่"} · {t.status} · {t.is_public ? "Public" : "Private"} · {t.price > 0 ? `฿${t.price}` : "ฟรี"}
              </p>
            </div>

            <div className="mt-4">
              <label className="relative flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-ink/20 bg-surface-off px-4 py-3 text-sm font-medium text-ink-soft transition hover:border-brand-blue hover:text-brand-blue">
                {uploading[t.id] ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {uploading[t.id] ? "กำลังอัปโหลด..." : "เปลี่ยนภาพ Thumbnail"}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => handleFileChange(t, e.target.files?.[0] || null)}
                  disabled={uploading[t.id]}
                />
              </label>

              {messages[t.id] && (
                <div
                  className={`mt-2 flex items-center gap-1 text-xs ${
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
          </div>
        ))}
      </div>
    </div>
  );
}
