"use client";

import { useState } from "react";
import { Reorder, motion } from "framer-motion";
import { Plus, Layers3, Briefcase, Cloud, HardDrive, Gem, Newspaper } from "lucide-react";
import { useServiceItems } from "@/hooks/useServiceItems";
import { usePricingPlans } from "@/hooks/usePricingPlans";
import { usePortfolioItems } from "@/hooks/usePortfolioItems";
import { useBlogPosts } from "@/hooks/useBlogPosts";
import { Button } from "@/components/ui/Button";
import { ServiceFormModal } from "@/components/admin/ServiceFormModal";
import { PricingFormModal } from "@/components/admin/PricingFormModal";
import { PortfolioFormModal } from "@/components/admin/PortfolioFormModal";
import { BlogFormModal } from "@/components/admin/BlogFormModal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ServiceRow } from "@/components/admin/ServiceRow";
import { PricingRow } from "@/components/admin/PricingRow";
import { PortfolioRow } from "@/components/admin/PortfolioRow";
import { BlogRow } from "@/components/admin/BlogRow";
import { MissingTableBanner } from "@/components/admin/MissingTableBanner";
import { deleteSiteImageByUrl } from "@/lib/storageApi";
import type { BlogPost, PortfolioItem, PricingPlan, ServiceItem } from "@/lib/types";
import { cn } from "@/lib/utils";

type Tab = "services" | "pricing" | "portfolio" | "blog";

export default function ContentManagerPage() {
  const [tab, setTab] = useState<Tab>("services");

  const {
    items: services,
    isRemote: isServicesRemote,
    tableMissing: isServicesTableMissing,
    addItem: addServiceItem,
    updateItem: updateServiceItem,
    deleteItem: deleteServiceItem,
    reorderItems: reorderServiceItems,
  } = useServiceItems();

  const {
    items: pricingPlans,
    isRemote: isPricingRemote,
    tableMissing: isPricingTableMissing,
    addItem: addPricingPlan,
    updateItem: updatePricingPlan,
    deleteItem: deletePricingPlan,
    reorderItems: reorderPricingPlans,
  } = usePricingPlans();

  const {
    items: portfolio,
    isRemote: isPortfolioRemote,
    tableMissing: isPortfolioTableMissing,
    addItem: addPortfolioItem,
    updateItem: updatePortfolioItem,
    deleteItem: deletePortfolioItem,
    reorderItems: reorderPortfolioItems,
  } = usePortfolioItems();

  const {
    posts: blogPosts,
    isRemote: isBlogRemote,
    tableMissing: isBlogTableMissing,
    error: blogError,
    addPost: addBlogPost,
    updatePost: updateBlogPost,
    deletePost: deleteBlogPost,
  } = useBlogPosts();

  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [deletingServiceId, setDeletingServiceId] = useState<string | null>(null);

  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [editingPricing, setEditingPricing] = useState<PricingPlan | null>(null);
  const [deletingPricingId, setDeletingPricingId] = useState<string | null>(null);

  const [portfolioModalOpen, setPortfolioModalOpen] = useState(false);
  const [editingPortfolio, setEditingPortfolio] = useState<PortfolioItem | null>(null);
  const [deletingPortfolioId, setDeletingPortfolioId] = useState<string | null>(null);

  const [blogModalOpen, setBlogModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [deletingBlogId, setDeletingBlogId] = useState<string | null>(null);

  return (
    <div>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-ink">จัดการเนื้อหา & การ์ด</h1>
        <p className="text-sm text-ink-soft">
          เพิ่ม แก้ไข ลบ หรือลากเพื่อสลับตำแหน่งการ์ดบริการและผลงาน — การเปลี่ยนแปลงจะแสดงผลบนหน้าเว็บทันที
        </p>
      </div>

      <div className="mt-6 flex gap-2 rounded-xl bg-white p-1.5 shadow-soft w-fit">
        {(
          [
            { key: "services", label: "บริการ", icon: Layers3 },
            { key: "pricing", label: "แพ็กเกจราคา", icon: Gem },
            { key: "portfolio", label: "ผลงาน", icon: Briefcase },
            { key: "blog", label: "บทความ", icon: Newspaper },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "relative flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-colors duration-200",
              tab === t.key ? "text-white" : "text-ink-soft hover:text-ink"
            )}
          >
            {tab === t.key && (
              <motion.span
                layoutId="content-tab-active"
                className="absolute inset-0 rounded-lg bg-brand-gradient"
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
              />
            )}
            <t.icon className="relative h-4 w-4" />
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>

      {tab === "services" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <p className="text-sm text-ink-faint">ทั้งหมด {services.length} รายการ · ลากที่ไอคอน ⠿ เพื่อสลับตำแหน่ง</p>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
                  isServicesRemote && !isServicesTableMissing
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-amber-50 text-amber-600"
                )}
              >
                {isServicesRemote && !isServicesTableMissing ? (
                  <>
                    <Cloud className="h-3 w-3" /> Supabase (เรียลไทม์)
                  </>
                ) : (
                  <>
                    <HardDrive className="h-3 w-3" /> {isServicesTableMissing ? "ยังไม่ได้สร้างตาราง" : "Local Storage"}
                  </>
                )}
              </span>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setEditingService(null);
                setServiceModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              เพิ่มบริการ
            </Button>
          </div>

          {isServicesTableMissing && (
            <MissingTableBanner
              tableName="service_items"
              migrationFile={[
                "supabase/migrations/20260724_2_create_site_settings_and_more.sql",
                "supabase/migrations/20260724_3_storage_and_service_images.sql",
              ]}
            />
          )}

          <Reorder.Group axis="y" values={services} onReorder={reorderServiceItems} className="space-y-3">
            {services.map((item) => (
              <ServiceRow
                key={item.id}
                item={item}
                onEdit={() => {
                  setEditingService(item);
                  setServiceModalOpen(true);
                }}
                onDelete={() => setDeletingServiceId(item.id)}
              />
            ))}
          </Reorder.Group>

          {services.length === 0 && (
            <div className="rounded-xl2 border border-dashed border-ink/15 py-16 text-center text-sm text-ink-faint">
              ยังไม่มีบริการ กด &quot;เพิ่มบริการ&quot; เพื่อเริ่มต้น
            </div>
          )}
        </motion.div>
      )}

      {tab === "pricing" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <p className="text-sm text-ink-faint">ทั้งหมด {pricingPlans.length} แพ็กเกจ · ลากที่ไอคอน ⠿ เพื่อสลับตำแหน่ง</p>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
                  isPricingRemote && !isPricingTableMissing
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-amber-50 text-amber-600"
                )}
              >
                {isPricingRemote && !isPricingTableMissing ? (
                  <>
                    <Cloud className="h-3 w-3" /> Supabase (เรียลไทม์)
                  </>
                ) : (
                  <>
                    <HardDrive className="h-3 w-3" /> {isPricingTableMissing ? "ยังไม่ได้สร้างตาราง" : "Local Storage"}
                  </>
                )}
              </span>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setEditingPricing(null);
                setPricingModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              เพิ่มแพ็กเกจ
            </Button>
          </div>

          {isPricingTableMissing && (
            <MissingTableBanner
              tableName="pricing_plans"
              migrationFile="supabase/migrations/20260724_4_pricing_plans.sql"
            />
          )}

          <Reorder.Group axis="y" values={pricingPlans} onReorder={reorderPricingPlans} className="space-y-3">
            {pricingPlans.map((item) => (
              <PricingRow
                key={item.id}
                item={item}
                onEdit={() => {
                  setEditingPricing(item);
                  setPricingModalOpen(true);
                }}
                onDelete={() => setDeletingPricingId(item.id)}
              />
            ))}
          </Reorder.Group>

          {pricingPlans.length === 0 && (
            <div className="rounded-xl2 border border-dashed border-ink/15 py-16 text-center text-sm text-ink-faint">
              ยังไม่มีแพ็กเกจราคา กด &quot;เพิ่มแพ็กเกจ&quot; เพื่อเริ่มต้น
            </div>
          )}
        </motion.div>
      )}

      {tab === "portfolio" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <p className="text-sm text-ink-faint">ทั้งหมด {portfolio.length} รายการ · ลากที่ไอคอน ⠿ เพื่อสลับตำแหน่ง</p>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
                  isPortfolioRemote && !isPortfolioTableMissing
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-amber-50 text-amber-600"
                )}
              >
                {isPortfolioRemote && !isPortfolioTableMissing ? (
                  <>
                    <Cloud className="h-3 w-3" /> Supabase (เรียลไทม์)
                  </>
                ) : (
                  <>
                    <HardDrive className="h-3 w-3" /> {isPortfolioTableMissing ? "ยังไม่ได้สร้างตาราง" : "Local Storage"}
                  </>
                )}
              </span>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setEditingPortfolio(null);
                setPortfolioModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              เพิ่มผลงาน
            </Button>
          </div>

          {isPortfolioTableMissing && <MissingTableBanner tableName="portfolio_items" migrationFile="supabase/migrations/20260724_create_portfolio_items.sql" />}

          <Reorder.Group axis="y" values={portfolio} onReorder={reorderPortfolioItems} className="space-y-3">
            {portfolio.map((item) => (
              <PortfolioRow
                key={item.id}
                item={item}
                onEdit={() => {
                  setEditingPortfolio(item);
                  setPortfolioModalOpen(true);
                }}
                onDelete={() => setDeletingPortfolioId(item.id)}
              />
            ))}
          </Reorder.Group>

          {portfolio.length === 0 && (
            <div className="rounded-xl2 border border-dashed border-ink/15 py-16 text-center text-sm text-ink-faint">
              ยังไม่มีผลงาน กด &quot;เพิ่มผลงาน&quot; เพื่อเริ่มต้น
            </div>
          )}
        </motion.div>
      )}

      {tab === "blog" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <p className="text-sm text-ink-faint">ทั้งหมด {blogPosts.length} บทความ · เรียงตามวันที่สร้างล่าสุด</p>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
                  isBlogRemote && !isBlogTableMissing
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-amber-50 text-amber-600"
                )}
              >
                {isBlogRemote && !isBlogTableMissing ? (
                  <>
                    <Cloud className="h-3 w-3" /> Supabase (เรียลไทม์)
                  </>
                ) : (
                  <>
                    <HardDrive className="h-3 w-3" /> {isBlogTableMissing ? "ยังไม่ได้สร้างตาราง" : "Local Storage"}
                  </>
                )}
              </span>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setEditingBlog(null);
                setBlogModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              เพิ่มบทความ
            </Button>
          </div>

          {isBlogTableMissing && (
            <MissingTableBanner tableName="blog_posts" migrationFile="supabase/migrations/20260727_blog_posts.sql" />
          )}

          {blogError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {blogError}
            </div>
          )}

          <div className="space-y-3">
            {blogPosts.map((item) => (
              <BlogRow
                key={item.id}
                item={item}
                onEdit={() => {
                  setEditingBlog(item);
                  setBlogModalOpen(true);
                }}
                onDelete={() => setDeletingBlogId(item.id)}
              />
            ))}
          </div>

          {blogPosts.length === 0 && (
            <div className="rounded-xl2 border border-dashed border-ink/15 py-16 text-center text-sm text-ink-faint">
              ยังไม่มีบทความ กด &quot;เพิ่มบทความ&quot; เพื่อเริ่มต้น
            </div>
          )}
        </motion.div>
      )}

      <ServiceFormModal
        open={serviceModalOpen}
        onClose={() => setServiceModalOpen(false)}
        initialData={editingService}
        onSubmit={(data) => {
          if (editingService) updateServiceItem(editingService.id, data);
          else addServiceItem(data);
        }}
      />

      <PricingFormModal
        open={pricingModalOpen}
        onClose={() => setPricingModalOpen(false)}
        initialData={editingPricing}
        onSubmit={(data) => {
          if (editingPricing) updatePricingPlan(editingPricing.id, data);
          else addPricingPlan(data);
        }}
      />

      <PortfolioFormModal
        open={portfolioModalOpen}
        onClose={() => setPortfolioModalOpen(false)}
        initialData={editingPortfolio}
        onSubmit={(data) => {
          if (editingPortfolio) updatePortfolioItem(editingPortfolio.id, data);
          else addPortfolioItem(data);
        }}
      />

      <BlogFormModal
        open={blogModalOpen}
        onClose={() => {
          setBlogModalOpen(false);
          setEditingBlog(null);
        }}
        initialData={editingBlog}
        isSlugTaken={(slug, excludeId) => blogPosts.some((p) => p.slug === slug && p.id !== excludeId)}
        onSubmit={async (data) => {
          if (editingBlog) await updateBlogPost(editingBlog.id, data);
          else await addBlogPost(data);
        }}
      />

      <ConfirmDialog
        open={!!deletingServiceId}
        title="ลบบริการนี้?"
        description="การลบไม่สามารถย้อนกลับได้"
        onCancel={() => setDeletingServiceId(null)}
        onConfirm={() => {
          if (deletingServiceId) {
            const item = services.find((s) => s.id === deletingServiceId);
            deleteServiceItem(deletingServiceId);
            if (item?.imageUrl) void deleteSiteImageByUrl(item.imageUrl);
          }
          setDeletingServiceId(null);
        }}
      />

      <ConfirmDialog
        open={!!deletingPricingId}
        title="ลบแพ็กเกจราคานี้?"
        description="การลบไม่สามารถย้อนกลับได้"
        onCancel={() => setDeletingPricingId(null)}
        onConfirm={() => {
          if (deletingPricingId) deletePricingPlan(deletingPricingId);
          setDeletingPricingId(null);
        }}
      />

      <ConfirmDialog
        open={!!deletingPortfolioId}
        title="ลบผลงานนี้?"
        description="การลบไม่สามารถย้อนกลับได้"
        onCancel={() => setDeletingPortfolioId(null)}
        onConfirm={() => {
          if (deletingPortfolioId) {
            const item = portfolio.find((p) => p.id === deletingPortfolioId);
            deletePortfolioItem(deletingPortfolioId);
            if (item?.imageUrl) void deleteSiteImageByUrl(item.imageUrl);
          }
          setDeletingPortfolioId(null);
        }}
      />

      <ConfirmDialog
        open={!!deletingBlogId}
        title="ลบบทความนี้?"
        description="การลบไม่สามารถย้อนกลับได้"
        onCancel={() => setDeletingBlogId(null)}
        onConfirm={() => {
          if (deletingBlogId) {
            const item = blogPosts.find((p) => p.id === deletingBlogId);
            deleteBlogPost(deletingBlogId);
            if (item?.coverImageUrl) void deleteSiteImageByUrl(item.coverImageUrl);
            if (item?.featuredImageUrl && item.featuredImageUrl !== item.coverImageUrl) {
              void deleteSiteImageByUrl(item.featuredImageUrl);
            }
          }
          setDeletingBlogId(null);
        }}
      />
    </div>
  );
}
