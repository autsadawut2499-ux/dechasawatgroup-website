"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Layers3 } from "lucide-react";
import { cn } from "@/lib/utils";

interface StoreProductGalleryProps {
  productName: string;
  thumbnailUrl: string;
  screenshotUrls: string[];
}

/** Deduped main preview + thumbnail strip (marketplace-style left column). */
export function StoreProductGallery({
  productName,
  thumbnailUrl,
  screenshotUrls,
}: StoreProductGalleryProps) {
  const galleryKey = [thumbnailUrl, ...screenshotUrls].join("|");
  const gallery = useMemo(() => {
    const urls = [thumbnailUrl, ...screenshotUrls].map((u) => u.trim()).filter(Boolean);
    return Array.from(new Set(urls));
  }, [thumbnailUrl, screenshotUrls]);

  const [active, setActive] = useState(0);

  useEffect(() => {
    setActive(0);
  }, [galleryKey]);

  useEffect(() => {
    if (active >= gallery.length) setActive(0);
  }, [active, gallery.length]);

  const showPrev = () => setActive((i) => (i - 1 + gallery.length) % gallery.length);
  const showNext = () => setActive((i) => (i + 1) % gallery.length);

  if (!gallery.length) {
    return (
      <div className="overflow-hidden rounded-xl2 border border-white/10 bg-luxury-navy-light">
        <div className="flex aspect-[4/3] items-center justify-center text-brand-blue-light/50">
          <Layers3 className="h-14 w-14" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl2 border border-white/10 bg-luxury-charcoal shadow-[0_20px_60px_-24px_rgba(0,0,0,0.8)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={gallery[active]}
          alt={`${productName} — preview ${active + 1}`}
          className="aspect-[4/3] w-full object-cover"
        />

        {gallery.length > 1 && (
          <>
            <button
              type="button"
              onClick={showPrev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur transition hover:bg-black/75"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur transition hover:bg-black/75"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white/85 backdrop-blur">
              {active + 1} / {gallery.length}
            </span>
          </>
        )}
      </div>

      {gallery.length > 1 && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white/80">Screenshots</h3>
            <span className="text-xs text-white/35">คลิกเพื่อสลับรูป</span>
          </div>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
            {gallery.slice(0, 5).map((url, index) => {
              const selected = active === index;
              return (
                <button
                  key={`${url}-${index}`}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Show image ${index + 1}`}
                  aria-current={selected}
                  className={cn(
                    "relative aspect-[4/3] overflow-hidden rounded-lg border-2 transition",
                    selected
                      ? "border-brand-blue shadow-[0_0_0_1px_rgba(59,110,246,0.45)]"
                      : "border-white/10 opacity-65 hover:opacity-100"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
