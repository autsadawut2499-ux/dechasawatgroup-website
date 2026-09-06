"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  LayoutTemplate,
  MessageSquareText,
  LogOut,
  Sparkles,
  ExternalLink,
  PanelsTopLeft,
  Image,
  BookOpen,
  AppWindow,
} from "lucide-react";
import { logoutAdmin } from "@/lib/auth";
import { useContactMessages } from "@/hooks/useContactMessages";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/admin", label: "ภาพรวม", icon: LayoutDashboard },
  { href: "/admin/content", label: "จัดการเนื้อหา & การ์ด", icon: PanelsTopLeft },
  { href: "/admin/templates", label: "เทมเพลต", icon: Image },
  { href: "/admin/ebooks", label: "E-Book", icon: BookOpen },
  { href: "/admin/appstore", label: "App Store (PWA)", icon: AppWindow },
  { href: "/admin/layout-customizer", label: "ปรับแต่งเลย์เอาต์", icon: LayoutTemplate },
  { href: "/admin/messages", label: "ข้อความติดต่อ", icon: MessageSquareText },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { messages } = useContactMessages();
  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-ink/5 bg-white">
      <div className="flex h-20 items-center gap-3 border-b border-ink/5 px-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-card">
          <Sparkles className="h-5 w-5" />
        </span>
        <div>
          <div className="text-sm font-bold text-ink">SkyNine Admin</div>
          <div className="text-xs text-ink-faint">Content Management</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors duration-200",
                active ? "text-white" : "text-ink-soft hover:bg-ink/5 hover:text-ink"
              )}
            >
              {active && (
                <motion.span
                  layoutId="admin-nav-active"
                  className="absolute inset-0 rounded-xl bg-brand-gradient shadow-card"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <item.icon className="relative h-4 w-4" />
              <span className="relative">{item.label}</span>
              {item.href === "/admin/messages" && unreadCount > 0 && (
                <span
                  className={cn(
                    "relative ml-auto flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold",
                    active ? "bg-white/25 text-white" : "bg-brand-blue/10 text-brand-blue"
                  )}
                >
                  {unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-ink/5 p-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-ink-soft transition-colors hover:bg-ink/5 hover:text-brand-blue"
        >
          <ExternalLink className="h-4 w-4" />
          ดูหน้าเว็บไซต์จริง
        </Link>
        <button
          onClick={() => {
            logoutAdmin();
            router.push("/admin/login");
          }}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-500 transition-colors hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          ออกจากระบบ
        </button>
      </div>
    </aside>
  );
}
