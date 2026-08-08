"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, LayoutGrid, Search, Sparkles } from "lucide-react";
import { StoreShell } from "@/components/store/StoreShell";
import { Container } from "@/components/ui/Container";
import { usePublishedStoreProducts } from "@/hooks/useStoreProducts";
import { cn } from "@/lib/utils";
import {
  STORE_CATEGORIES,
  formatStorePrice,
  storeCategoryLabel,
  type StoreCategoryId,
} from "@/lib/storeTypes";

export function StorePageClient() {
  const { products: allProducts, loading } = usePublishedStoreProducts();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<StoreCategoryId>("all");

  const products = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return allProducts.filter((product) => {
      if (category !== "all" && product.category !== category) return false;
      if (!normalized) return true;
      const haystack = [
        product.name,
        product.shortIntro,
        product.authorName,
        storeCategoryLabel(product.category),
        ...product.tags,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [allProducts, category, query]);

  return (
    <StoreShell>
      <main className="relative overflow-hidden pb-24 pt-28 lg:pb-32 lg:pt-32">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(ellipse_at_top,_rgba(59,110,246,0.22),_transparent_55%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 top-40 h-72 w-72 rounded-full bg-brand-purple/20 blur-3xl"
        />

        <Container className="relative">
          <header className="mx-auto max-w-3xl text-center">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-brand-blue-light backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Digital Store
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              คลังสินค้าดิจิตอล
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/60 sm:text-lg">
              ศูนย์รวม Web Apps, Plugins, Tools และ PWA พร้อมใช้งาน — ค้นหา เลือกซื้อ
              แล้วเข้าถึงจากคลังสินค้าของคุณได้ทันทีหลังชำระเงิน
            </p>
          </header>

          <div className="mx-auto mt-10 max-w-2xl">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/35" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหาชื่อสินค้า แท็ก ผู้สร้าง หรือคำอธิบาย..."
                className="w-full rounded-2xl border border-white/10 bg-luxury-charcoal/80 py-3.5 pl-12 pr-4 text-sm text-white placeholder:text-white/35 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.6)] outline-none transition focus:border-brand-blue/50 focus:ring-4 focus:ring-brand-blue/15"
              />
            </label>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {STORE_CATEGORIES.map((item) => {
              const active = category === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategory(item.id)}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-medium transition-all",
                    active
                      ? "bg-brand-gradient text-white shadow-glow"
                      : "border border-white/10 bg-white/5 text-white/65 hover:border-brand-blue/40 hover:text-white"
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {loading && products.length === 0 ? (
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-80 animate-pulse rounded-xl2 bg-luxury-charcoal-light/80" />
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <Link
                  key={product.id}
                  href={`/store/${product.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/8 bg-[#181a1b] shadow-[0_16px_48px_-20px_rgba(0,0,0,0.7)] transition duration-300 hover:border-brand-blue/35 hover:shadow-glow"
                >
                  <div className="relative aspect-[16/11] overflow-hidden bg-luxury-navy-light sm:aspect-[4/3]">
                    {product.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.thumbnailUrl}
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-brand-blue-light/70">
                        <LayoutGrid className="h-10 w-10" />
                      </div>
                    )}

                    <span className="absolute left-3 top-3 rounded-lg bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white shadow-md backdrop-blur-sm">
                      {storeCategoryLabel(product.category)}
                    </span>

                    <span className="absolute right-3 top-3 rounded-xl bg-[#121416]/92 px-3 py-1.5 text-sm font-bold tracking-tight text-white shadow-[0_8px_20px_-8px_rgba(0,0,0,0.8)] backdrop-blur-sm">
                      {formatStorePrice(product.price, product.isFree)}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col px-4 py-4 sm:px-5 sm:py-5">
                    <h2 className="line-clamp-1 text-base font-semibold text-white transition-colors duration-300 group-hover:text-brand-blue-light sm:text-lg">
                      {product.name}
                    </h2>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-white/55">
                      {product.shortIntro}
                    </p>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <p className="truncate text-xs font-medium text-teal-300/90 sm:text-sm">
                        {product.authorName}
                      </p>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-white/45 transition-colors duration-300 group-hover:text-brand-blue-light">
                        ดูรายละเอียด
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-14 rounded-xl2 border border-dashed border-white/15 bg-luxury-charcoal/60 px-6 py-16 text-center">
              <LayoutGrid className="mx-auto h-10 w-10 text-white/30" />
              <h2 className="mt-4 text-lg font-semibold text-white">ยังไม่มีสินค้าในหมวดนี้</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/50">
                เพิ่มสินค้าได้จากแอดมินเมนู Digital Store — รองรับ Web Apps, Plugins, Tools และ PWA
              </p>
            </div>
          )}
        </Container>
      </main>
    </StoreShell>
  );
}
