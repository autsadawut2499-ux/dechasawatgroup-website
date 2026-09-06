"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  ImageIcon,
  Loader2,
  Pencil,
  Plus,
  Receipt,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import type { Ebook, EbookOrder } from "@/lib/ebooksApi";
import { EBOOK_LOCALE_LABELS, type EbookLocale } from "@/lib/ebooksApi";

type AdminEbook = Ebook & {
  files?: {
    locale: string;
    file_type: string;
    file_path: string | null;
    cover_url: string | null;
    sample_url: string | null;
  }[];
};

const FILE_LOCALES: { locale: EbookLocale; label: string }[] = [
  { locale: "th", label: EBOOK_LOCALE_LABELS.th },
  { locale: "en", label: EBOOK_LOCALE_LABELS.en },
  { locale: "zh", label: EBOOK_LOCALE_LABELS.zh },
];

const EMPTY_FORM = {
  title: "",
  author: "",
  tagline: "",
  description: "",
  hashtags: "",
  price: 0,
  status: "draft",
  is_public: false,
  purchase_scope: "all",
};

type UploadKind = "cover" | "sample" | "file";

export default function AdminEbooksPage() {
  const [ebooks, setEbooks] = useState<AdminEbook[]>([]);
  const [orders, setOrders] = useState<EbookOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"books" | "orders">("books");

  const [newBook, setNewBook] = useState({ ...EMPTY_FORM });
  const [creating, setCreating] = useState(false);
  const [newMessage, setNewMessage] = useState<string | null>(null);

  const [editing, setEditing] = useState<Record<string, Partial<Ebook> & { hashtagsText?: string }>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [deleting, setDeleting] = useState<Record<string, boolean>>({});
  const [rowMessages, setRowMessages] = useState<Record<string, string | null>>({});
  const [uploading, setUploading] = useState<Record<string, boolean>>({});

  const load = () => {
    setLoading(true);
    Promise.all([
      fetch("/api/admin/ebooks").then((r) => r.json()),
      fetch("/api/admin/ebook-orders").then((r) => r.json()),
    ])
      .then(([e, o]) => {
        setEbooks(e.ebooks || []);
        setOrders(o.orders || []);
      })
      .catch(() => setError("โหลดข้อมูลไม่สำเร็จ"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const setMsg = (id: string, msg: string | null) =>
    setRowMessages((m) => ({ ...m, [id]: msg }));

  const handleCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newBook.title.trim()) return;
    setCreating(true);
    setNewMessage(null);
    try {
      const res = await fetch("/api/admin/ebooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBook),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "สร้าง E-Book ล้มเหลว");
      setNewBook({ ...EMPTY_FORM });
      setNewMessage("สร้าง E-Book สำเร็จ — อัปโหลดปกและไฟล์จากรายการด้านล่าง");
      load();
    } catch (err) {
      setNewMessage(err instanceof Error ? err.message : "สร้าง E-Book ล้มเหลว");
    } finally {
      setCreating(false);
    }
  };

  const handleUpload = async (
    ebook: AdminEbook,
    kind: UploadKind,
    file: File | null,
    lang?: string
  ) => {
    if (!file) return;
    const key = `${ebook.id}:${kind}${lang ? `:${lang}` : ""}`;
    setUploading((u) => ({ ...u, [key]: true }));
    setMsg(ebook.id, null);
    try {
      const form = new FormData();
      form.append("file", file);
      const qs = lang ? `&lang=${lang}` : "";
      const res = await fetch(`/api/admin/ebooks/${ebook.id}/upload?kind=${kind}${qs}`, {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "อัปโหลดล้มเหลว");
      setMsg(
        ebook.id,
        `อัปโหลด${kind === "cover" ? "ปก" : kind === "sample" ? "ตัวอย่าง" : `ไฟล์${lang ? ` (${lang.toUpperCase()})` : ""}`}สำเร็จ`
      );
      load();
    } catch (err) {
      setMsg(ebook.id, err instanceof Error ? err.message : "อัปโหลดล้มเหลว");
    } finally {
      setUploading((u) => ({ ...u, [key]: false }));
    }
  };

  const startEdit = (ebook: Ebook) =>
    setEditing((prev) => ({
      ...prev,
      [ebook.id]: { ...ebook, hashtagsText: (ebook.hashtags || []).join(", ") },
    }));

  const saveEdit = async (ebook: Ebook) => {
    const changes = editing[ebook.id];
    if (!changes) return;
    setSaving((s) => ({ ...s, [ebook.id]: true }));
    setMsg(ebook.id, null);
    try {
      const res = await fetch(`/api/admin/ebooks/${ebook.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: changes.title,
          author: changes.author,
          tagline: changes.tagline,
          description: changes.description,
          hashtags: changes.hashtagsText,
          price: changes.price,
          status: changes.status,
          is_public: changes.is_public,
          purchase_scope: changes.purchase_scope,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "บันทึกล้มเหลว");
      setEditing((prev) => {
        const next = { ...prev };
        delete next[ebook.id];
        return next;
      });
      setMsg(ebook.id, "บันทึกสำเร็จ");
      load();
    } catch (err) {
      setMsg(ebook.id, err instanceof Error ? err.message : "บันทึกล้มเหลว");
    } finally {
      setSaving((s) => ({ ...s, [ebook.id]: false }));
    }
  };

  const handleDelete = async (ebook: Ebook) => {
    if (!confirm(`ยืนยันลบ E-Book "${ebook.title}"?`)) return;
    setDeleting((d) => ({ ...d, [ebook.id]: true }));
    try {
      const res = await fetch(`/api/admin/ebooks/${ebook.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "ลบล้มเหลว");
      }
      load();
    } catch (err) {
      setMsg(ebook.id, err instanceof Error ? err.message : "ลบล้มเหลว");
    } finally {
      setDeleting((d) => ({ ...d, [ebook.id]: false }));
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand-blue" />
      </div>
    );
  }
  if (error) return <p className="text-red-500">{error}</p>;

  const paidOrders = orders.filter((o) => o.status === "paid");
  const totalRevenue = paidOrders.reduce((sum, o) => sum + Number(o.amount || 0), 0);
  const totalViews = ebooks.reduce((sum, e) => sum + (e.view_count || 0), 0);
  const totalDownloads = ebooks.reduce((sum, e) => sum + (e.download_count || 0), 0);
  const ebookTitle = (id: string | null) =>
    ebooks.find((e) => e.id === id)?.title || "(ถูกลบแล้ว)";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-ink">
          <BookOpen className="h-6 w-6 text-brand-blue" />
          จัดการ E-Book
        </h1>
        <p className="mt-1 text-sm text-ink-soft">
          อัปโหลดไฟล์เล่ม (PDF/EPUB) ปก ตัวอย่างฟรี ตั้งราคา และดูคำสั่งซื้อ
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "ยอดขาย (ชำระแล้ว)", value: `฿${totalRevenue.toLocaleString("th-TH")}`, icon: Receipt },
          { label: "คำสั่งซื้อสำเร็จ", value: paidOrders.length, icon: CheckCircle2 },
          { label: "ยอดเข้าชมหน้าหนังสือ", value: totalViews, icon: Eye },
          { label: "ยอดดาวน์โหลด", value: totalDownloads, icon: Download },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-ink/5 bg-white p-4 shadow-soft"
          >
            <div className="flex items-center gap-2 text-xs text-ink-soft">
              <s.icon className="h-4 w-4 text-brand-blue" />
              {s.label}
            </div>
            <div className="mt-2 text-2xl font-extrabold text-ink">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {(
          [
            { key: "books", label: "หนังสือทั้งหมด" },
            { key: "orders", label: `คำสั่งซื้อ (${orders.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${
              tab === t.key
                ? "border-brand-blue bg-brand-blue/10 text-brand-blue"
                : "border-ink/10 bg-white text-ink-soft hover:text-brand-blue"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "orders" ? (
        <div className="overflow-x-auto rounded-xl border border-ink/5 bg-white shadow-soft">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink/5 bg-surface-off text-xs uppercase text-ink-faint">
              <tr>
                <th className="px-4 py-3">วันที่</th>
                <th className="px-4 py-3">หนังสือ</th>
                <th className="px-4 py-3">อีเมล</th>
                <th className="px-4 py-3">ยอด</th>
                <th className="px-4 py-3">สถานะ</th>
                <th className="px-4 py-3">Session</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-ink-faint">
                    ยังไม่มีคำสั่งซื้อ
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="border-b border-ink/5 last:border-0">
                    <td className="px-4 py-3 text-ink-soft">
                      {new Date(o.created_at).toLocaleString("th-TH")}
                    </td>
                    <td className="px-4 py-3 font-medium text-ink">{ebookTitle(o.ebook_id)}</td>
                    <td className="px-4 py-3 text-ink-soft">{o.email || "-"}</td>
                    <td className="px-4 py-3 text-ink">
                      ฿{Number(o.amount || 0).toLocaleString("th-TH")}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          o.status === "paid"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : o.status === "pending"
                              ? "bg-amber-500/10 text-amber-600"
                              : "bg-red-500/10 text-red-500"
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td className="max-w-40 truncate px-4 py-3 font-mono text-xs text-ink-faint">
                      {o.session_id}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          {/* Create form */}
          <form
            onSubmit={handleCreate}
            className="overflow-hidden rounded-xl border border-ink/5 bg-white p-6 shadow-soft"
          >
            <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
              <Plus className="h-5 w-5" />
              เพิ่ม E-Book ใหม่
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-ink-soft">ชื่อเรื่อง *</label>
                <input
                  required
                  value={newBook.title}
                  onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-ink-soft">ผู้แต่ง</label>
                <input
                  value={newBook.author}
                  onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-ink-soft">คำโปรย (Tagline)</label>
                <input
                  value={newBook.tagline}
                  onChange={(e) => setNewBook({ ...newBook, tagline: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-ink-soft">
                  แฮชแท็ก (คั่นด้วย ,)
                </label>
                <input
                  value={newBook.hashtags}
                  onChange={(e) => setNewBook({ ...newBook, hashtags: e.target.value })}
                  placeholder="#AI, #Business"
                  className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-ink-soft">ราคา (บาท, 0 = ฟรี)</label>
                <input
                  type="number"
                  min={0}
                  value={newBook.price}
                  onChange={(e) => setNewBook({ ...newBook, price: Number(e.target.value) })}
                  className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-ink-soft">รูปแบบการขาย</label>
                <select
                  value={newBook.purchase_scope}
                  onChange={(e) => setNewBook({ ...newBook, purchase_scope: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                >
                  <option value="all">ซื้อครั้งเดียว ปลดล็อกทุกภาษา</option>
                  <option value="per_locale">ขายแยกตามภาษา</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink-soft">สถานะ</label>
                  <select
                    value={newBook.status}
                    onChange={(e) => setNewBook({ ...newBook, status: e.target.value })}
                    className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
                <div className="flex items-end gap-2 pb-2">
                  <input
                    type="checkbox"
                    id="new_is_public"
                    checked={newBook.is_public}
                    onChange={(e) => setNewBook({ ...newBook, is_public: e.target.checked })}
                    className="h-4 w-4 rounded border-ink/20 text-brand-blue"
                  />
                  <label htmlFor="new_is_public" className="text-sm text-ink-soft">
                    แสดงต่อสาธารณะ
                  </label>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-ink-soft">คำอธิบาย</label>
                <textarea
                  value={newBook.description}
                  onChange={(e) => setNewBook({ ...newBook, description: e.target.value })}
                  rows={3}
                  className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={creating || !newBook.title.trim()}
              className="mt-4 flex items-center gap-2 rounded-xl bg-brand-gradient px-8 py-2.5 text-sm font-semibold text-white shadow-card transition hover:shadow-card-lg disabled:cursor-not-allowed disabled:opacity-60"
            >
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {creating ? "กำลังสร้าง..." : "สร้าง E-Book"}
            </button>
            {newMessage && (
              <div
                className={`mt-3 flex items-center gap-1 text-sm ${
                  newMessage.includes("สำเร็จ") ? "text-emerald-600" : "text-red-500"
                }`}
              >
                {newMessage.includes("สำเร็จ") ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                {newMessage}
              </div>
            )}
          </form>

          {/* Books list */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ebooks.map((book) => {
              const edit = editing[book.id];
              const isEditing = Boolean(edit);

              return (
                <div
                  key={book.id}
                  className="overflow-hidden rounded-xl border border-ink/5 bg-white p-4 shadow-soft"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-slate-100">
                    {book.cover_url ? (
                      // eslint-disable-next-line @next/next/no-img-element -- admin preview of uploaded cover
                      <img
                        src={book.cover_url}
                        alt={book.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-300">
                        <ImageIcon className="h-10 w-10" />
                      </div>
                    )}
                  </div>

                  <div className="mt-4 space-y-3">
                    {isEditing ? (
                      <>
                        <input
                          value={edit.title ?? book.title}
                          onChange={(e) =>
                            setEditing((p) => ({ ...p, [book.id]: { ...edit, title: e.target.value } }))
                          }
                          className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                        />
                        <input
                          value={edit.author ?? book.author ?? ""}
                          placeholder="ผู้แต่ง"
                          onChange={(e) =>
                            setEditing((p) => ({ ...p, [book.id]: { ...edit, author: e.target.value } }))
                          }
                          className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                        />
                        <input
                          value={edit.tagline ?? book.tagline ?? ""}
                          placeholder="คำโปรย"
                          onChange={(e) =>
                            setEditing((p) => ({ ...p, [book.id]: { ...edit, tagline: e.target.value } }))
                          }
                          className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                        />
                        <input
                          value={edit.hashtagsText ?? ""}
                          placeholder="แฮชแท็ก (คั่นด้วย ,)"
                          onChange={(e) =>
                            setEditing((p) => ({
                              ...p,
                              [book.id]: { ...edit, hashtagsText: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                        />
                        <input
                          type="number"
                          min={0}
                          value={edit.price ?? book.price}
                          onChange={(e) =>
                            setEditing((p) => ({
                              ...p,
                              [book.id]: { ...edit, price: Number(e.target.value) },
                            }))
                          }
                          className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                        />
                        <select
                          value={edit.status ?? book.status}
                          onChange={(e) =>
                            setEditing((p) => ({ ...p, [book.id]: { ...edit, status: e.target.value } }))
                          }
                          className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                        >
                          <option value="draft">Draft</option>
                          <option value="published">Published</option>
                        </select>
                        <select
                          value={edit.purchase_scope ?? book.purchase_scope ?? "all"}
                          onChange={(e) =>
                            setEditing((p) => ({
                              ...p,
                              [book.id]: { ...edit, purchase_scope: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                        >
                          <option value="all">ซื้อครั้งเดียว ปลดล็อกทุกภาษา</option>
                          <option value="per_locale">ขายแยกตามภาษา</option>
                        </select>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={`pub_${book.id}`}
                            checked={Boolean(edit.is_public ?? book.is_public)}
                            onChange={(e) =>
                              setEditing((p) => ({
                                ...p,
                                [book.id]: { ...edit, is_public: e.target.checked },
                              }))
                            }
                            className="h-4 w-4 rounded border-ink/20 text-brand-blue"
                          />
                          <label htmlFor={`pub_${book.id}`} className="text-sm text-ink-soft">
                            แสดงต่อสาธารณะ
                          </label>
                        </div>
                        <textarea
                          value={edit.description ?? book.description ?? ""}
                          onChange={(e) =>
                            setEditing((p) => ({
                              ...p,
                              [book.id]: { ...edit, description: e.target.value },
                            }))
                          }
                          rows={2}
                          className="w-full rounded-lg border border-ink/10 bg-surface-off px-3 py-2 text-sm text-ink outline-none focus:border-brand-blue"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => saveEdit(book)}
                            disabled={saving[book.id]}
                            className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-brand-gradient py-2 text-sm font-semibold text-white disabled:opacity-60"
                          >
                            {saving[book.id] ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-4 w-4" />
                            )}
                            บันทึก
                          </button>
                          <button
                            onClick={() =>
                              setEditing((p) => {
                                const next = { ...p };
                                delete next[book.id];
                                return next;
                              })
                            }
                            className="rounded-xl border border-ink/10 px-4 py-2 text-sm text-ink-soft hover:bg-ink/5"
                          >
                            ยกเลิก
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <h3 className="font-semibold text-ink">{book.title}</h3>
                        <p className="text-xs text-ink-soft">
                          {book.author || "ไม่ระบุผู้แต่ง"} · ฿{Number(book.price).toLocaleString("th-TH")} ·{" "}
                          {book.status} · {book.is_public ? "Public" : "Private"}
                        </p>
                        <p className="flex items-center gap-3 text-xs text-ink-faint">
                          <span className="flex items-center gap-1">
                            <Eye className="h-3.5 w-3.5" /> {book.view_count || 0}
                          </span>
                          <span className="flex items-center gap-1">
                            <Download className="h-3.5 w-3.5" /> {book.download_count || 0}
                          </span>
                          <span className="flex items-center gap-1">
                            <FileText className="h-3.5 w-3.5" />
                            {book.files && book.files.some((f) => f.file_path)
                              ? `ไฟล์: ${book.files.filter((f) => f.file_path).map((f) => f.locale.toUpperCase()).join("/")}`
                              : book.file_path
                                ? `ไฟล์ ${book.file_type?.toUpperCase()}`
                                : "ยังไม่มีไฟล์"}
                          </span>
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEdit(book)}
                            className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-ink/10 py-2 text-sm font-medium text-ink transition hover:border-brand-blue/40 hover:text-brand-blue"
                          >
                            <Pencil className="h-4 w-4" /> แก้ไข
                          </button>
                          <button
                            onClick={() => handleDelete(book)}
                            disabled={deleting[book.id]}
                            className="rounded-xl border border-red-200 px-4 py-2 text-sm text-red-500 transition hover:bg-red-50 disabled:opacity-60"
                          >
                            {deleting[book.id] ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </>
                    )}

                    {rowMessages[book.id] && (
                      <div
                        className={`text-xs ${
                          rowMessages[book.id]?.includes("สำเร็จ")
                            ? "text-emerald-600"
                            : "text-red-500"
                        }`}
                      >
                        {rowMessages[book.id]}
                      </div>
                    )}

                    {/* Uploads */}
                    <div className="space-y-2 border-t border-ink/5 pt-3">
                      {(
                        [
                          { kind: "cover" as UploadKind, label: "อัปโหลดปก", accept: "image/*" },
                          { kind: "sample" as UploadKind, label: "อัปโหลดตัวอย่างฟรี", accept: ".pdf" },
                        ]
                      ).map((u) => {
                        const key = `${book.id}:${u.kind}`;
                        return (
                          <label
                            key={u.kind}
                            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-ink/15 py-2 text-xs font-medium text-ink-soft transition hover:border-brand-blue/40 hover:text-brand-blue"
                          >
                            {uploading[key] ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Upload className="h-3.5 w-3.5" />
                            )}
                            {u.label}
                            <input
                              type="file"
                              accept={u.accept}
                              className="hidden"
                              disabled={uploading[key]}
                              onChange={(e) => handleUpload(book, u.kind, e.target.files?.[0] || null)}
                            />
                          </label>
                        );
                      })}

                      <div className="rounded-lg bg-surface-off p-2">
                        <p className="mb-2 text-[11px] font-semibold text-ink-faint">
                          ไฟล์เล่ม / ปก / ตัวอย่าง แยกตามภาษา
                        </p>
                        <div className="space-y-1.5">
                          {FILE_LOCALES.map(({ locale, label }) => {
                            const fileRow = book.files?.find((f) => f.locale === locale);
                            const slots: {
                              kind: UploadKind;
                              label: string;
                              accept: string;
                              done: boolean;
                            }[] = [
                              {
                                kind: "file",
                                label: "เล่ม",
                                accept: ".pdf,.epub",
                                done: Boolean(fileRow?.file_path),
                              },
                              {
                                kind: "cover",
                                label: "ปก",
                                accept: "image/*",
                                done: Boolean(fileRow?.cover_url),
                              },
                              {
                                kind: "sample",
                                label: "ตัวอย่าง",
                                accept: ".pdf",
                                done: Boolean(fileRow?.sample_url),
                              },
                            ];
                            return (
                              <div
                                key={locale}
                                className="flex items-center gap-2 rounded-lg border border-ink/10 bg-white px-2 py-1.5"
                              >
                                <span className="w-12 shrink-0 text-[11px] font-bold text-ink">
                                  {label}
                                </span>
                                {slots.map((s) => {
                                  const key = `${book.id}:${s.kind}:${locale}`;
                                  return (
                                    <label
                                      key={s.kind}
                                      className={`flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-md border border-dashed px-1.5 py-1.5 text-[10px] font-medium transition ${
                                        s.done
                                          ? "border-emerald-300 bg-emerald-50 text-emerald-600"
                                          : "border-ink/15 text-ink-soft hover:border-brand-blue/40 hover:text-brand-blue"
                                      }`}
                                    >
                                      {uploading[key] ? (
                                        <Loader2 className="h-3 w-3 animate-spin" />
                                      ) : s.done ? (
                                        <CheckCircle2 className="h-3 w-3" />
                                      ) : (
                                        <Upload className="h-3 w-3" />
                                      )}
                                      {s.label}
                                      <input
                                        type="file"
                                        accept={s.accept}
                                        className="hidden"
                                        disabled={uploading[key]}
                                        onChange={(e) =>
                                          handleUpload(
                                            book,
                                            s.kind,
                                            e.target.files?.[0] || null,
                                            locale
                                          )
                                        }
                                      />
                                    </label>
                                  );
                                })}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
