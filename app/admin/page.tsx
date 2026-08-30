"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Briefcase,
  Layers3,
  MessageSquareText,
  ToggleRight,
  ArrowRight,
  PanelsTopLeft,
  LayoutTemplate,
  Gem,
  Newspaper,
  Image,
} from "lucide-react";
import { useSiteStore } from "@/store/useSiteStore";
import { useSupabaseStatusStore } from "@/store/useSupabaseStatusStore";
import { useContactMessages } from "@/hooks/useContactMessages";
import { useServiceItems } from "@/hooks/useServiceItems";
import { usePricingPlans } from "@/hooks/usePricingPlans";
import { usePortfolioItems } from "@/hooks/usePortfolioItems";
import { useBlogPosts } from "@/hooks/useBlogPosts";
import { StatCard } from "@/components/admin/StatCard";
import { MissingTableBanner } from "@/components/admin/MissingTableBanner";
import { formatDate } from "@/lib/utils";

export default function AdminDashboardPage() {
  const content = useSiteStore((state) => state.content);
  const settingsTableMissing = useSupabaseStatusStore((state) => state.settingsTableMissing);
  const { messages, tableMissing: messagesTableMissing } = useContactMessages();
  const { items: serviceItems, tableMissing: servicesTableMissing } = useServiceItems();
  const { items: pricingPlans, tableMissing: pricingTableMissing } = usePricingPlans();
  const { items: portfolioItems, tableMissing: portfolioTableMissing } = usePortfolioItems();
  const { posts: blogPosts, tableMissing: blogTableMissing } = useBlogPosts();

  const sections = [content.hero, content.services, content.pricing, content.portfolio, content.contact];
  const enabledCount = sections.filter((s) => s.enabled).length;
  const unreadCount = messages.filter((m) => !m.read).length;

  const missingTables = [
    servicesTableMissing && "service_items",
    pricingTableMissing && "pricing_plans",
    portfolioTableMissing && "portfolio_items",
    settingsTableMissing && "site_settings",
    messagesTableMissing && "contact_messages",
    blogTableMissing && "blog_posts",
  ].filter(Boolean) as string[];

  const missingMigrations = [
    portfolioTableMissing && "supabase/migrations/20260724_create_portfolio_items.sql",
    (servicesTableMissing || settingsTableMissing || messagesTableMissing) &&
      "supabase/migrations/20260724_2_create_site_settings_and_more.sql",
    servicesTableMissing && "supabase/migrations/20260724_3_storage_and_service_images.sql",
    pricingTableMissing && "supabase/migrations/20260724_4_pricing_plans.sql",
    blogTableMissing && "supabase/migrations/20260727_blog_posts.sql",
  ].filter(Boolean) as string[];

  return (
    <div>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-ink">ภาพรวมระบบ</h1>
        <p className="text-sm text-ink-soft">
          จัดการเนื้อหาเว็บไซต์ SkyNine แบบเรียลไทม์จากที่นี่
        </p>
      </div>

      {missingTables.length > 0 && (
        <div className="mt-6">
          <MissingTableBanner tableName={missingTables.join(", ")} migrationFile={missingMigrations} />
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-6">
        <StatCard label="บริการทั้งหมด" value={serviceItems.length} icon={Layers3} delay={0} />
        <StatCard
          label="แพ็กเกจราคา"
          value={pricingPlans.length}
          icon={Gem}
          accent="purple"
          delay={0.05}
        />
        <StatCard
          label="ผลงานทั้งหมด"
          value={portfolioItems.length}
          icon={Briefcase}
          accent="purple"
          delay={0.1}
        />
        <StatCard
          label="บทความทั้งหมด"
          value={blogPosts.length}
          icon={Newspaper}
          delay={0.12}
        />
        <StatCard
          label="ข้อความใหม่"
          value={unreadCount}
          icon={MessageSquareText}
          delay={0.15}
        />
        <StatCard
          label="ส่วนที่เปิดใช้งาน"
          value={`${enabledCount}/5`}
          icon={ToggleRight}
          accent="purple"
          delay={0.2}
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="lg:col-span-2 rounded-xl2 border border-ink/5 bg-white p-6 shadow-soft"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">ข้อความล่าสุด</h2>
            <Link href="/admin/messages" className="flex items-center gap-1 text-sm font-medium text-brand-blue hover:underline">
              ดูทั้งหมด <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-5 space-y-3">
            {messages.length === 0 && (
              <p className="py-8 text-center text-sm text-ink-faint">ยังไม่มีข้อความติดต่อเข้ามา</p>
            )}
            {messages.slice(0, 5).map((msg) => (
              <div
                key={msg.id}
                className="flex items-center justify-between rounded-xl border border-ink/5 bg-surface-off px-4 py-3"
              >
                <div>
                  <div className="flex items-center gap-2 text-sm font-medium text-ink">
                    {msg.name}
                    {!msg.read && <span className="h-2 w-2 rounded-full bg-brand-blue" />}
                  </div>
                  <div className="mt-0.5 line-clamp-1 text-xs text-ink-faint">{msg.message}</div>
                </div>
                <span className="shrink-0 text-xs text-ink-faint">{formatDate(msg.createdAt)}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="space-y-4"
        >
          <Link
            href="/admin/content"
            className="group flex items-center gap-4 rounded-xl2 border border-ink/5 bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-card transition-transform duration-300 group-hover:rotate-6">
              <PanelsTopLeft className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-semibold text-ink">จัดการเนื้อหา & การ์ด</div>
              <div className="text-xs text-ink-faint">เพิ่ม/แก้ไข/ลบ/สลับตำแหน่ง</div>
            </div>
          </Link>

          <Link
            href="/admin/templates"
            className="group flex items-center gap-4 rounded-xl2 border border-ink/5 bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-card transition-transform duration-300 group-hover:rotate-6">
              <Image className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-semibold text-ink">จัดการเทมเพลต</div>
              <div className="text-xs text-ink-faint">อัปโหลด Thumbnail และตรวจสอบเทมเพลต</div>
            </div>
          </Link>

          <Link
            href="/admin/layout-customizer"
            className="group flex items-center gap-4 rounded-xl2 border border-ink/5 bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-purple text-white shadow-card transition-transform duration-300 group-hover:rotate-6">
              <LayoutTemplate className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-semibold text-ink">ปรับแต่งเลย์เอาต์</div>
              <div className="text-xs text-ink-faint">เปิด/ปิด และแก้ไขข้อความหัวข้อ</div>
            </div>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
