"use client";

import { useState } from "react";
import { Cloud, HardDrive, Plus, Store } from "lucide-react";
import { useStoreProductsAdmin } from "@/hooks/useStoreProducts";
import { Button } from "@/components/ui/Button";
import { StoreProductFormModal } from "@/components/admin/StoreProductFormModal";
import { StoreProductRow } from "@/components/admin/StoreProductRow";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { MissingTableBanner } from "@/components/admin/MissingTableBanner";
import { deleteSiteImageByUrl } from "@/lib/storageApi";
import type { StoreProduct } from "@/lib/storeTypes";

export default function AdminStorePage() {
  const {
    products,
    loading,
    isRemote,
    tableMissing,
    error,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useStoreProductsAdmin();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StoreProduct | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Digital Store</h1>
          <p className="mt-1 text-sm text-ink-soft">
            อัปโหลดสินค้า Web App / Plugin / Tool / PWA พร้อมราคา สื่อ ไฟล์ดาวน์โหลด และลิงก์ Live Demo
          </p>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-surface-off px-3 py-1 text-xs font-medium text-ink-faint">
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
        <Button
          size="sm"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          เพิ่มสินค้า
        </Button>
      </div>

      {tableMissing && (
        <div className="mt-6">
          <MissingTableBanner
            tableName="store_products"
            migrationFile="supabase/migrations/20260808_store_products.sql"
          />
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="mt-6 space-y-3">
        {loading && products.length === 0 ? (
          <div className="rounded-xl2 border border-dashed border-ink/15 py-16 text-center text-sm text-ink-faint">
            กำลังโหลดสินค้า...
          </div>
        ) : (
          products.map((item) => (
            <StoreProductRow
              key={item.id}
              item={item}
              onEdit={() => {
                setEditing(item);
                setModalOpen(true);
              }}
              onDelete={() => setDeletingId(item.id)}
            />
          ))
        )}
      </div>

      {!loading && products.length === 0 && (
        <div className="mt-6 rounded-xl2 border border-dashed border-ink/15 py-16 text-center">
          <Store className="mx-auto h-10 w-10 text-ink-faint" />
          <p className="mt-3 text-sm text-ink-faint">ยังไม่มีสินค้า กด &quot;เพิ่มสินค้า&quot; เพื่อเริ่มต้น</p>
        </div>
      )}

      <StoreProductFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        initialData={editing}
        isSlugTaken={(slug, excludeId) => products.some((p) => p.slug === slug && p.id !== excludeId)}
        onSubmit={async (data) => {
          if (editing) await updateProduct(editing.id, data);
          else await addProduct(data);
        }}
      />

      <ConfirmDialog
        open={!!deletingId}
        title="ลบสินค้านี้?"
        description="การลบไม่สามารถย้อนกลับได้ — รูปและไฟล์ใน Storage จะถูกลบเท่าที่ระบบรู้จัก"
        onCancel={() => setDeletingId(null)}
        onConfirm={() => {
          if (!deletingId) return;
          const item = products.find((p) => p.id === deletingId);
          void deleteProduct(deletingId);
          if (item?.thumbnailUrl) void deleteSiteImageByUrl(item.thumbnailUrl);
          item?.screenshotUrls.forEach((url) => void deleteSiteImageByUrl(url));
          if (item?.sourceFileUrl) void deleteSiteImageByUrl(item.sourceFileUrl);
          setDeletingId(null);
        }}
      />
    </div>
  );
}
