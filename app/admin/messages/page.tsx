"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, MailOpen, Trash2, Inbox, Cloud, HardDrive } from "lucide-react";
import { useContactMessages } from "@/hooks/useContactMessages";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { MissingTableBanner } from "@/components/admin/MissingTableBanner";
import { formatDate, cn } from "@/lib/utils";

export default function MessagesPage() {
  const { messages, loading, isRemote, tableMissing, markAsRead, deleteMessage } = useContactMessages({
    refreshOnMount: true,
  });
  const [deletingId, setDeletingId] = useState<string | null>(null);

  return (
    <div>
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-ink">ข้อความติดต่อ</h1>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
              isRemote && !tableMissing ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
            )}
          >
            {isRemote && !tableMissing ? (
              <>
                <Cloud className="h-3 w-3" /> Supabase (เรียลไทม์)
              </>
            ) : (
              <>
                <HardDrive className="h-3 w-3" /> {tableMissing ? "ยังไม่ได้สร้างตาราง" : "Local Storage"}
              </>
            )}
          </span>
        </div>
        <p className="text-sm text-ink-soft">
          ข้อความทั้งหมดที่ลูกค้าส่งเข้ามาผ่านฟอร์มติดต่อบนหน้าเว็บ
        </p>
      </div>

      {tableMissing && (
        <div className="mt-6">
          <MissingTableBanner tableName="contact_messages" />
        </div>
      )}

      <div className="mt-8 space-y-3">
        {loading && messages.length === 0 ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-xl2 border border-ink/5 bg-white" />
            ))}
          </div>
        ) : (
          <>
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -24, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.3 }}
                  className={cn(
                    "rounded-xl2 border p-6 shadow-soft transition-colors",
                    msg.read ? "border-ink/5 bg-white" : "border-brand-blue/20 bg-brand-gradient-soft"
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <span
                        className={cn(
                          "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                          msg.read ? "bg-ink/5 text-ink-faint" : "bg-brand-gradient text-white shadow-card"
                        )}
                      >
                        {msg.read ? <MailOpen className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
                      </span>
                      <div>
                        <div className="font-semibold text-ink">{msg.name}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-faint">
                          {msg.phone ? (
                            <a href={`tel:${msg.phone.replace(/[^0-9+]/g, "")}`} className="hover:text-brand-blue">
                              {msg.phone}
                            </a>
                          ) : null}
                          {msg.serviceType ? (
                            <span className="rounded-full bg-brand-blue/10 px-2 py-0.5 font-medium text-brand-blue">
                              {msg.serviceType}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-ink-soft">{msg.message}</p>
                        <div className="mt-3 text-xs text-ink-faint">{formatDate(msg.createdAt)}</div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {!msg.read && (
                        <button
                          onClick={() => markAsRead(msg.id)}
                          className="rounded-lg px-3 py-1.5 text-xs font-medium text-brand-blue transition-colors hover:bg-brand-blue/10"
                        >
                          ทำเครื่องหมายว่าอ่านแล้ว
                        </button>
                      )}
                      <button
                        onClick={() => setDeletingId(msg.id)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-red-50 hover:text-red-500"
                        aria-label="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {messages.length === 0 && (
              <div className="flex flex-col items-center rounded-xl2 border border-dashed border-ink/15 py-20 text-center">
                <Inbox className="h-10 w-10 text-ink-faint" />
                <p className="mt-4 text-sm text-ink-faint">ยังไม่มีข้อความติดต่อเข้ามา</p>
              </div>
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        open={!!deletingId}
        title="ลบข้อความนี้?"
        description="การลบไม่สามารถย้อนกลับได้"
        onCancel={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) deleteMessage(deletingId);
          setDeletingId(null);
        }}
      />
    </div>
  );
}
