"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  AppWindow,
  CheckCircle2,
  Download,
  ExternalLink,
  ImageIcon,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import type { PwaApp } from "@/lib/pwaApps";

const EMPTY_FORM = {
  name: "",
  tagline: "",
  description: "",
  url: "",
  category: "",
  price: 0,
  status: "draft",
  is_public: false,
};

export default function AdminAppStorePage() {
  const [apps, setApps] = useState<PwaApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newApp, setNewApp] = useState({ ...EMPTY_FORM });
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Record<string, Partial<PwaApp>>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [uploading, setUploading] = useState<Record<string, boolean>>({});
  const [messages, setMessages] = useState<Record<string, string | null>>({});
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  const setMsg = (id: string, m: string | null) => setMessages((p) => ({ ...p, [id]: m }));
  const setErr = (id: string, e: string | null) => setErrors((p) => ({ ...p, [id]: e }));

  const load = async () => {
    const res = await fetch("/api/admin/pwa-apps");
    const data = await res.json();
    if (res.ok) setApps((data.apps as PwaApp[]) ?? []);
  };

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setErr("new", null);
    try {
      const res = await fetch("/api/admin/pwa-apps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newApp),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "สร้างแอปไม่สำเร็จ");
      setNewApp({ ...EMPTY_FORM });
      setShowCreate(false);
      await load();
    } catch (err) {
      setErr("new", err instanceof Error ? err.message : "สร้างแอปไม่สำเร็จ");
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (app: PwaApp) => {
    setEditing((p) => ({
      ...p,
      [app.id]: { ...app },
    }));
  };

  const saveEdit = async (app: PwaApp) => {
    const changes = editing[app.id];
    if (!changes) return;
    setSaving((s) => ({ ...s, [app.id]: true }));
    setMsg(app.id, null);
    setErr(app.id, null);
    try {
      const res = await fetch(`/api/admin/pwa-apps/${app.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: changes.name,
          tagline: changes.tagline,
          description: changes.description,
          url: changes.url,
          category: changes.category,
          price: changes.price,
          status: changes.status,
          is_public: changes.is_public,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "บันทึกไม่สำเร็จ");
      setEditing((p) => {
        const next = { ...p };
        delete next[app.id];
        return next;
      });
      setMsg(app.id, "บันทึกแล้ว");
      await load();
    } catch (err) {
      setErr(app.id, err instanceof Error ? err.message : "บันทึกไม่สำเร็จ");
    } finally {
      setSaving((s) => ({ ...s, [app.id]: false }));
    }
  };

  const handleDelete = async (app: PwaApp) => {
    if (!window.confirm(`ลบแอป "${app.name}" ? การกระทำนี้ย้อนกลับไม่ได้`)) return;
    try {
      const res = await fetch(`/api/admin/pwa-apps/${app.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "ลบไม่สำเร็จ");
      await load();
    } catch (err) {
      setErr(app.id, err instanceof Error ? err.message : "ลบไม่สำเร็จ");
    }
  };

  const handleIconUpload = async (app: PwaApp, file: File | null) => {
    if (!file) return;
    setUploading((u) => ({ ...u, [app.id]: true }));
    setMsg(app.id, null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(`/api/admin/pwa-apps/${app.id}/upload`, {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "อัปโหลดล้มเหลว");
      setMsg(app.id, "อัปโหลดไอคอนสำเร็จ");
      await load();
    } catch (err) {
      setErr(app.id, err instanceof Error ? err.message : "อัปโหลดล้มเหลว");
    } finally {
      setUploading((u) => ({ ...u, [app.id]: false }));
    }
  };

  const totalInstalls = apps.reduce((sum, a) => sum + (a.install_count || 0), 0);
  const publishedCount = apps.filter((a) => a.status === "published" && a.is_public).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-ink">
            <AppWindow className="h-7 w-7 text-brand-blue" />
            จัดการ App Store (PWA)
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            เพิ่มลิงก์แอป ไอคอน และราคา — แอปที่ published + แสดงสาธารณะจะขึ้นหน้า /appstore
          </p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 rounded-xl bg-brand-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-card transition hover:shadow-card-lg"
        >
          <Plus className="h-4 w-4" />
          เพิ่มแอปใหม่
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "แอปทั้งหมด", value: apps.length },
          { label: "เผยแพร่แล้ว", value: publishedCount },
          { label: "ยอดติดตั้งรวม", value: totalInstalls },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-ink/10 bg-white p-5 shadow-card">
            <p className="text-2xl font-bold text-ink">{s.value.toLocaleString("th-TH")}</p>
            <p className="mt-1 text-xs text-ink-faint">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Create form */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-brand-blue/20 bg-white p-6 shadow-card"
        >
          <h2 className="mb-4 text-lg font-bold text-ink">เพิ่มแอป PWA ใหม่</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-ink-soft">ชื่อแอป *</label>
              <input
                value={newApp.name}
                onChange={(e) => setNewApp({ ...newApp, name: e.target.value })}
                required
                className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-ink-soft">URL แอป (ลิงก์ติดตั้ง) *</label>
              <input
                value={newApp.url}
                onChange={(e) => setNewApp({ ...newApp, url: e.target.value })}
                required
                type="url"
                placeholder="https://..."
                className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-ink-soft">คำโปรยสั้น</label>
              <input
                value={newApp.tagline}
                onChange={(e) => setNewApp({ ...newApp, tagline: e.target.value })}
                className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-ink-soft">หมวดหมู่</label>
              <input
                value={newApp.category}
                onChange={(e) => setNewApp({ ...newApp, category: e.target.value })}
                placeholder="เช่น ธุรกิจ, ร้านค้า"
                className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-ink-soft">ราคา (บาท) — 0 = ฟรี</label>
              <input
                type="number"
                min={0}
                value={newApp.price}
                onChange={(e) => setNewApp({ ...newApp, price: Number(e.target.value) })}
                className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
              />
            </div>
            <div className="flex items-end gap-4">
              <select
                value={newApp.status}
                onChange={(e) => setNewApp({ ...newApp, status: e.target.value })}
                className="flex-1 rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
              <label className="flex items-center gap-2 pb-2 text-sm text-ink-soft">
                <input
                  type="checkbox"
                  checked={newApp.is_public}
                  onChange={(e) => setNewApp({ ...newApp, is_public: e.target.checked })}
                  className="h-4 w-4 accent-brand-blue"
                />
                แสดงสาธารณะ
              </label>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-ink-soft">รายละเอียด</label>
              <textarea
                value={newApp.description}
                onChange={(e) => setNewApp({ ...newApp, description: e.target.value })}
                rows={2}
                className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
              />
            </div>
          </div>
          {errors["new"] && (
            <p className="mt-3 flex items-center gap-1 text-sm text-red-500">
              <XCircle className="h-4 w-4" /> {errors["new"]}
            </p>
          )}
          <div className="mt-4 flex gap-3">
            <button
              type="submit"
              disabled={creating}
              className="flex items-center gap-2 rounded-xl bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-card disabled:opacity-60"
            >
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              สร้างแอป
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-xl border border-ink/10 px-5 py-2.5 text-sm font-medium text-ink-soft hover:text-ink"
            >
              ยกเลิก
            </button>
          </div>
        </form>
      )}

      {/* App list */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
        </div>
      ) : apps.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink/15 bg-surface-off p-10 text-center text-sm text-ink-soft">
          ยังไม่มีแอป — กด &ldquo;เพิ่มแอปใหม่&rdquo; เพื่อเริ่มต้น
        </div>
      ) : (
        <div className="space-y-4">
          {apps.map((app) => {
            const edit = editing[app.id];
            const isEditing = Boolean(edit);
            return (
              <div
                key={app.id}
                className="rounded-2xl border border-ink/10 bg-white p-5 shadow-card"
              >
                <div className="flex flex-wrap items-start gap-4">
                  {app.icon_url ? (
                    // eslint-disable-next-line @next/next/no-img-element -- admin-provided icon URL
                    <img
                      src={app.icon_url}
                      alt={app.name}
                      className="h-14 w-14 rounded-xl object-cover ring-1 ring-ink/10"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-gradient-soft text-brand-blue">
                      <ImageIcon className="h-6 w-6" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          value={edit.name ?? ""}
                          onChange={(e) =>
                            setEditing((p) => ({ ...p, [app.id]: { ...edit, name: e.target.value } }))
                          }
                          className="rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm outline-none focus:border-brand-blue"
                          placeholder="ชื่อแอป"
                        />
                        <input
                          value={edit.url ?? ""}
                          onChange={(e) =>
                            setEditing((p) => ({ ...p, [app.id]: { ...edit, url: e.target.value } }))
                          }
                          className="rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm outline-none focus:border-brand-blue"
                          placeholder="URL แอป"
                        />
                        <input
                          value={edit.tagline ?? ""}
                          onChange={(e) =>
                            setEditing((p) => ({ ...p, [app.id]: { ...edit, tagline: e.target.value } }))
                          }
                          className="rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm outline-none focus:border-brand-blue"
                          placeholder="คำโปรย"
                        />
                        <input
                          value={edit.category ?? ""}
                          onChange={(e) =>
                            setEditing((p) => ({ ...p, [app.id]: { ...edit, category: e.target.value } }))
                          }
                          className="rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm outline-none focus:border-brand-blue"
                          placeholder="หมวดหมู่"
                        />
                        <input
                          type="number"
                          min={0}
                          value={edit.price ?? 0}
                          onChange={(e) =>
                            setEditing((p) => ({ ...p, [app.id]: { ...edit, price: Number(e.target.value) } }))
                          }
                          className="rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm outline-none focus:border-brand-blue"
                          placeholder="ราคา"
                        />
                        <select
                          value={edit.status ?? app.status}
                          onChange={(e) =>
                            setEditing((p) => ({ ...p, [app.id]: { ...edit, status: e.target.value } }))
                          }
                          className="rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm outline-none focus:border-brand-blue"
                        >
                          <option value="draft">Draft</option>
                          <option value="published">Published</option>
                        </select>
                        <textarea
                          value={edit.description ?? ""}
                          onChange={(e) =>
                            setEditing((p) => ({ ...p, [app.id]: { ...edit, description: e.target.value } }))
                          }
                          rows={2}
                          className="rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm outline-none focus:border-brand-blue sm:col-span-2"
                          placeholder="รายละเอียด"
                        />
                        <label className="flex items-center gap-2 text-sm text-ink-soft">
                          <input
                            type="checkbox"
                            checked={edit.is_public ?? app.is_public}
                            onChange={(e) =>
                              setEditing((p) => ({
                                ...p,
                                [app.id]: { ...edit, is_public: e.target.checked },
                              }))
                            }
                            className="h-4 w-4 accent-brand-blue"
                          />
                          แสดงสาธารณะ
                        </label>
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-ink">{app.name}</h3>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              app.status === "published" && app.is_public
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-ink/5 text-ink-faint"
                            }`}
                          >
                            {app.status === "published" && app.is_public ? "ออนไลน์" : "ซ่อน"}
                          </span>
                          <span className="rounded-full bg-brand-blue/10 px-2 py-0.5 text-[11px] font-semibold text-brand-blue">
                            {Number(app.price) <= 0
                              ? "ฟรี"
                              : `฿${Number(app.price).toLocaleString("th-TH")}`}
                          </span>
                        </div>
                        <a
                          href={app.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 flex items-center gap-1 truncate text-xs text-ink-faint hover:text-brand-blue"
                        >
                          <ExternalLink className="h-3 w-3 shrink-0" />
                          {app.url}
                        </a>
                        <div className="mt-2 flex flex-wrap gap-4 text-xs text-ink-faint">
                          <span className="flex items-center gap-1">
                            <Download className="h-3.5 w-3.5" />
                            ติดตั้ง {app.install_count.toLocaleString("th-TH")} ครั้ง
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {isEditing ? (
                      <button
                        onClick={() => saveEdit(app)}
                        disabled={saving[app.id]}
                        className="flex items-center gap-1 rounded-lg bg-brand-gradient px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
                      >
                        {saving[app.id] ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        บันทึก
                      </button>
                    ) : (
                      <button
                        onClick={() => startEdit(app)}
                        className="flex items-center gap-1 rounded-lg border border-ink/10 px-3 py-2 text-xs font-medium text-ink-soft hover:border-brand-blue/40 hover:text-brand-blue"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        แก้ไข
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(app)}
                      className="rounded-lg border border-red-200 p-2 text-red-500 transition hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Icon upload */}
                <div className="mt-4">
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-ink/15 py-2 text-xs font-medium text-ink-soft transition hover:border-brand-blue/40 hover:text-brand-blue sm:max-w-xs">
                    {uploading[app.id] ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    อัปโหลดไอคอนแอป (สี่เหลี่ยมจัตุรัส)
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploading[app.id]}
                      onChange={(e) => handleIconUpload(app, e.target.files?.[0] || null)}
                    />
                  </label>
                </div>

                {messages[app.id] && (
                  <p className="mt-3 flex items-center gap-1 text-xs text-emerald-600">
                    <CheckCircle2 className="h-3.5 w-3.5" /> {messages[app.id]}
                  </p>
                )}
                {errors[app.id] && (
                  <p className="mt-3 flex items-center gap-1 text-xs text-red-500">
                    <XCircle className="h-3.5 w-3.5" /> {errors[app.id]}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
