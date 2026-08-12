"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Boxes,
  CalendarDays,
  Code2,
  FileStack,
  Layers3,
  MonitorSmartphone,
  MessageCircle,
  Play,
  ShoppingCart,
  Sparkles,
  Tag,
  UserRound,
} from "lucide-react";
import { StoreShell } from "@/components/store/StoreShell";
import { StoreProductGallery } from "@/components/store/StoreProductGallery";
import { StoreLiveDemo } from "@/components/store/StoreLiveDemo";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { StoreCheckoutModal } from "@/components/store/StoreCheckoutModal";
import { usePublishedStoreProducts } from "@/hooks/useStoreProducts";
import { FormattedText } from "@/lib/richText";
import { cn, formatDate } from "@/lib/utils";
import {
  STORE_PLATFORMS,
  formatStorePrice,
  normalizeAuthorContactUrl,
  storeCategoryLabel,
  type StoreProduct,
} from "@/lib/storeTypes";

interface StoreProductDetailClientProps {
  slug: string;
  initialProduct?: StoreProduct | null;
}

type DetailTab = "details" | "reviews" | "instructions" | "license";

const COUNTER_META: {
  key: keyof StoreProduct["itemCounters"];
  label: string;
  icon: typeof Layers3;
}[] = [
  { key: "appState", label: "App State", icon: Sparkles },
  { key: "components", label: "Components", icon: Boxes },
  { key: "customFunctions", label: "Custom Functions", icon: Code2 },
  { key: "dataTypes", label: "Data Types", icon: FileStack },
  { key: "pages", label: "Pages", icon: Layers3 },
];

function slugsMatch(a: string, b: string) {
  try {
    return a.normalize("NFC") === b.normalize("NFC");
  } catch {
    return a === b;
  }
}

function RichBlocks({ text, empty }: { text: string; empty: string }) {
  const blocks = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (!blocks.length) return <p className="text-sm text-white/40">{empty}</p>;
  return (
    <div className="space-y-4 text-base leading-relaxed text-white/70">
      {blocks.map((paragraph, index) => (
        <p key={index} className="whitespace-pre-line">
          <FormattedText text={paragraph} tone="dark" />
        </p>
      ))}
    </div>
  );
}

export function StoreProductDetailClient({ slug, initialProduct = null }: StoreProductDetailClientProps) {
  const { products, loading } = usePublishedStoreProducts();
  const remoteProduct = products.find((item) => slugsMatch(item.slug, slug)) ?? null;
  const product = remoteProduct ?? initialProduct;

  const [tab, setTab] = useState<DetailTab>("details");
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    setTab("details");
  }, [product?.id]);

  if (loading && !product) {
    return (
      <StoreShell>
        <main className="pb-24 pt-32">
          <Container>
            <div className="grid gap-8 lg:grid-cols-2">
              <div className="h-[420px] animate-pulse rounded-xl2 bg-luxury-charcoal" />
              <div className="h-[420px] animate-pulse rounded-xl2 bg-luxury-charcoal" />
            </div>
          </Container>
        </main>
      </StoreShell>
    );
  }

  if (!product) {
    return (
      <StoreShell>
        <main className="pb-24 pt-32">
          <Container className="max-w-3xl">
            <Link
              href="/store"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-white/55 hover:text-brand-blue-light"
            >
              <ArrowLeft className="h-4 w-4" />
              กลับไปหน้าร้าน
            </Link>
            <div className="mt-14 rounded-xl2 border border-dashed border-white/15 py-16 text-center text-sm text-white/40">
              ไม่พบสินค้านี้ หรือยังไม่ได้เผยแพร่
            </div>
          </Container>
        </main>
      </StoreShell>
    );
  }

  const contactUrl = normalizeAuthorContactUrl(product.authorContactUrl);

  const platformLabels = product.platforms
    .map((id) => STORE_PLATFORMS.find((p) => p.id === id)?.label ?? id)
    .join(" · ");

  return (
    <StoreShell>
      <main className="relative overflow-hidden pb-24 pt-28 lg:pb-32 lg:pt-32">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,_rgba(59,110,246,0.18),_transparent_55%)]"
        />

        <Container className="relative">
          <Link
            href="/store"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-white/55 transition-colors hover:text-brand-blue-light"
          >
            <ArrowLeft className="h-4 w-4" />
            กลับไปหน้าร้าน
          </Link>

          <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <div className="space-y-4 lg:sticky lg:top-28">
              <StoreProductGallery
                productName={product.name}
                thumbnailUrl={product.thumbnailUrl}
                screenshotUrls={product.screenshotUrls}
              />

              {product.tags.length > 0 && (
                <div className="rounded-xl2 border border-white/10 bg-luxury-charcoal/90 p-5">
                  <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                    <Tag className="h-4 w-4 text-brand-blue-light" />
                    Tags
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/65"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-5 rounded-xl2 border border-white/10 bg-luxury-charcoal/95 p-6 shadow-[0_24px_70px_-28px_rgba(0,0,0,0.85)] sm:p-8">
              <div>
                <span className="text-sm font-semibold text-brand-blue-light">
                  {storeCategoryLabel(product.category)}
                </span>
                <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {product.name}
                </h1>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <span className="text-2xl font-bold text-emerald-300">
                    {formatStorePrice(product.price, product.isFree)}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/45">
                    Reviews เร็ว ๆ นี้
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-gradient text-white">
                    <UserRound className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {product.authorName || "Dechasawat Group"}
                    </div>
                    <div className="text-xs text-white/40">Creator / ผู้พัฒนา</div>
                  </div>
                </div>
              </div>

              <p className="text-base leading-relaxed text-white/65">{product.shortIntro}</p>

              {product.highlights.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-white">Highlights</h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-white/65">
                    {product.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {product.advantages && (
                <div>
                  <h3 className="text-sm font-semibold text-white">Advantages</h3>
                  <div className="mt-2">
                    <RichBlocks text={product.advantages} empty="" />
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button
                  size="lg"
                  className="flex-1 !bg-brand-blue hover:!bg-brand-blue-light sm:min-w-[12rem]"
                  onClick={() => setCheckoutOpen(true)}
                >
                  <ShoppingCart className="h-5 w-5" />
                  {product.isFree ? "รับสินค้าฟรี" : "ซื้อเลย / ซื้อเว็บไซต์นี้"}
                </Button>
                {product.liveDemoUrl ? (
                  <Button
                    size="lg"
                    className="flex-1 !border !border-emerald-400/40 !bg-emerald-500/15 !text-emerald-300 hover:!bg-emerald-500/25 sm:min-w-[10rem]"
                    onClick={() => {
                      document.getElementById("live-demo")?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }}
                  >
                    <Play className="h-5 w-5" />
                    Test Live
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    className="flex-1 !border !border-white/10 !bg-white/5 !text-white/35 sm:min-w-[10rem]"
                    disabled
                  >
                    <Play className="h-5 w-5" />
                    ยังไม่มี Live Demo
                  </Button>
                )}
                {contactUrl ? (
                  <a
                    href={contactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#06C755]/45 bg-[#06C755]/15 px-8 py-4 text-base font-medium text-[#7dffb3] transition hover:bg-[#06C755]/25 sm:min-w-[12rem]"
                  >
                    <MessageCircle className="h-5 w-5" />
                    ติดต่อผู้สร้าง
                  </a>
                ) : null}
              </div>

              <div className="border-b border-white/10">
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      ["details", "Details"],
                      ["reviews", "Reviews"],
                      ["instructions", "Instructions"],
                      ["license", "License"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTab(id)}
                      className={cn(
                        "relative px-4 py-3 text-sm font-semibold transition-colors",
                        tab === id ? "text-brand-blue-light" : "text-white/40 hover:text-white/75"
                      )}
                    >
                      {label}
                      {tab === id && (
                        <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand-gradient" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-h-[180px]">
                {tab === "details" && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <h3 className="text-sm font-semibold text-white">Item Details</h3>
                      <div className="mt-3 divide-y divide-white/8">
                        {COUNTER_META.map(({ key, label, icon: Icon }) => (
                          <div key={key} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                            <span className="inline-flex items-center gap-2 text-white/60">
                              <Icon className="h-4 w-4 text-brand-blue-light" />
                              {label}
                            </span>
                            <span className="font-semibold text-white">{product.itemCounters[key]}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                        <h3 className="text-sm font-semibold text-white">Features</h3>
                        <ul className="mt-3 space-y-2 text-sm text-white/65">
                          {product.features.length ? (
                            product.features.map((item) => (
                              <li key={item} className="flex gap-2">
                                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-purple-light" />
                                {item}
                              </li>
                            ))
                          ) : (
                            <li className="text-white/35">—</li>
                          )}
                        </ul>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                        <h3 className="text-sm font-semibold text-white">Tech Stack / Integrations</h3>
                        <ul className="mt-3 space-y-2 text-sm text-white/65">
                          {product.techStack.length ? (
                            product.techStack.map((item) => (
                              <li key={item} className="flex gap-2">
                                <Code2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-blue-light" />
                                {item}
                              </li>
                            ))
                          ) : (
                            <li className="text-white/35">—</li>
                          )}
                        </ul>
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <h3 className="text-sm font-semibold text-white">Template Details</h3>
                      <div className="mt-3 space-y-2.5 text-sm">
                        <div className="flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-2 text-white/60">
                            <MonitorSmartphone className="h-4 w-4 text-brand-blue-light" />
                            Supported Platforms
                          </span>
                          <span className="font-medium text-white">{platformLabels || "—"}</span>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-2 text-white/60">
                            <Sparkles className="h-4 w-4 text-brand-blue-light" />
                            Current Version
                          </span>
                          <span className="font-medium text-white">{product.version || "1.0"}</span>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-2 text-white/60">
                            <CalendarDays className="h-4 w-4 text-brand-blue-light" />
                            Last Updated
                          </span>
                          <span className="font-medium text-white">
                            {formatDate(product.updatedAt || product.createdAt)}
                          </span>
                        </div>
                        {product.liveDemoUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              document.getElementById("live-demo")?.scrollIntoView({
                                behavior: "smooth",
                                block: "start",
                              });
                            }}
                            className="inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-emerald-300 hover:underline"
                          >
                            เลื่อนไป Live Demo ในหน้านี้
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {tab === "reviews" && (
                  <div className="rounded-xl border border-dashed border-white/15 px-4 py-10 text-center text-sm text-white/40">
                    ระบบรีวิวยังไม่เปิดใช้ — จะเพิ่มให้ลูกค้าให้คะแนนหลังซื้อได้ในขั้นถัดไป
                  </div>
                )}

                {tab === "instructions" && (
                  <RichBlocks text={product.instructions} empty="ยังไม่มีคู่มือติดตั้ง / วิธีใช้งาน" />
                )}

                {tab === "license" && (
                  <RichBlocks text={product.license} empty="ยังไม่มีเงื่อนไข License" />
                )}
              </div>
            </div>
          </div>

          {product.liveDemoUrl ? (
            <div className="mt-10">
              <StoreLiveDemo url={product.liveDemoUrl} productName={product.name} />
            </div>
          ) : null}
        </Container>
      </main>

      <StoreCheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} product={product} />
    </StoreShell>
  );
}
