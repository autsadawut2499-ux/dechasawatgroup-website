"use client";

import { useEffect, useMemo, useState } from "react";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { cn } from "@/lib/utils";

type ViewportMode = "desktop" | "tablet" | "mobile";

const VIEWPORTS: {
  id: ViewportMode;
  label: string;
  width: string;
  icon: typeof Monitor;
}[] = [
  { id: "desktop", label: "Desktop", width: "100%", icon: Monitor },
  { id: "tablet", label: "Tablet", width: "768px", icon: Tablet },
  { id: "mobile", label: "Mobile", width: "390px", icon: Smartphone },
];

interface StoreLiveDemoProps {
  url: string;
  productName: string;
}

export function StoreLiveDemo({ url, productName }: StoreLiveDemoProps) {
  const [mode, setMode] = useState<ViewportMode>("desktop");
  const [loaded, setLoaded] = useState(false);

  const safeUrl = useMemo(() => {
    const trimmed = url.trim();
    if (!trimmed) return "";
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
    return `https://${trimmed}`;
  }, [url]);

  useEffect(() => {
    setLoaded(false);
  }, [safeUrl]);

  if (!safeUrl) return null;

  const active = VIEWPORTS.find((v) => v.id === mode) ?? VIEWPORTS[0];
  const framed = mode !== "desktop";

  return (
    <section
      id="live-demo"
      className="scroll-mt-28 rounded-xl2 border border-white/10 bg-luxury-charcoal/90 p-4 shadow-[0_24px_70px_-28px_rgba(0,0,0,0.85)] sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Live Demo</h2>
          <p className="mt-1 text-sm text-white/45">
            ทดลองใช้งานจริงภายในหน้านี้ — ไม่เด้งออกไปแท็บภายนอก
          </p>
        </div>

        <div
          role="toolbar"
          aria-label="Device viewport switcher"
          className="inline-flex rounded-xl border border-white/10 bg-black/30 p-1"
        >
          {VIEWPORTS.map(({ id, label, icon: Icon }) => {
            const selected = mode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm",
                  selected
                    ? "bg-brand-blue text-white shadow-glow"
                    : "text-white/55 hover:bg-white/5 hover:text-white"
                )}
                aria-pressed={selected}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative mt-5 flex min-h-[620px] items-start justify-center overflow-x-auto rounded-xl bg-luxury-navy/80 p-3 sm:min-h-[680px] sm:p-5">
        {!loaded && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <div className="rounded-full border border-white/10 bg-black/40 px-4 py-2 text-sm text-white/60 backdrop-blur">
              กำลังโหลด Live Demo…
            </div>
          </div>
        )}

        <div
          className={cn(
            "relative mx-auto w-full origin-top transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            framed && "rounded-[1.75rem] border-[10px] border-luxury-charcoal-light bg-black shadow-[0_25px_80px_-20px_rgba(0,0,0,0.85),inset_0_0_0_1px_rgba(255,255,255,0.08)]"
          )}
          style={{
            maxWidth: active.width,
            width: mode === "desktop" ? "100%" : active.width,
          }}
        >
          {framed && (
            <div className="mx-auto mb-2 h-1.5 w-16 rounded-full bg-white/15" aria-hidden />
          )}

          <div
            className={cn(
              "overflow-hidden bg-white",
              framed ? "rounded-[1.1rem]" : "rounded-xl border border-white/10"
            )}
          >
            <iframe
              key={safeUrl}
              src={safeUrl}
              title={`Live demo — ${productName}`}
              className="block w-full border-0 bg-white"
              style={{ height: mode === "mobile" ? 700 : 640 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen; web-share"
              // Interactive app runtime: scripts/forms/same-origin needed for Vercel demos.
              // Popups disabled so users stay inside our storefront.
              sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-downloads allow-presentation allow-pointer-lock"
              onLoad={() => setLoaded(true)}
            />
          </div>

          {framed && (
            <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-white/10" aria-hidden />
          )}
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-white/35">
        หากเฟรมว่าง ปลายทางอาจตั้งค่าห้ามฝัง iframe (X-Frame-Options) — ให้ใส่ลิงก์ Vercel ที่อนุญาต embedding ในช่อง Live Demo URL
      </p>
    </section>
  );
}
