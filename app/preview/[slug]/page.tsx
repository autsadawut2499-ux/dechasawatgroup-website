"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, ExternalLink, Monitor, Smartphone, Tablet } from "lucide-react";

const viewports = {
  desktop: {
    label: "Desktop",
    icon: Monitor,
    width: "100%",
    maxWidth: "100%",
  },
  tablet: {
    label: "iPad",
    icon: Tablet,
    width: "768px",
    maxWidth: "100%",
  },
  mobile: {
    label: "Mobile",
    icon: Smartphone,
    width: "375px",
    maxWidth: "100%",
  },
};

type ViewportKey = keyof typeof viewports;

export default function PreviewPage() {
  const params = useParams() as { slug: string };
  const slug = params.slug;
  const [viewport, setViewport] = useState<ViewportKey>("desktop");

  const current = viewports[viewport];
  const src = `/site/${slug}?preview=1`;

  return (
    <div className="flex min-h-screen flex-col bg-[#0A0E1A]">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0B1221]/90 px-4 py-3 shadow-lg backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-4">
            <a
              href="/editor"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Back to editor"
            >
              <ArrowLeft className="h-5 w-5" />
            </a>
            <h1 className="hidden text-sm font-semibold text-white sm:block">
              Preview: <span className="text-brand-blue-light">{slug}</span>
            </h1>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] p-1">
            {(Object.keys(viewports) as ViewportKey[]).map((key) => {
              const item = viewports[key];
              const Icon = item.icon;
              const active = key === viewport;
              return (
                <button
                  key={key}
                  onClick={() => setViewport(key)}
                  className={`
                    flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all
                    ${active ? "bg-brand-gradient text-white shadow" : "text-white/60 hover:bg-white/10 hover:text-white"}
                  `}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <span className="hidden sm:inline">Open site</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </header>

      <main className="flex flex-1 items-start justify-center overflow-hidden p-4 sm:p-8">
        <div
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl transition-all duration-300"
          style={{ width: current.width, maxWidth: current.maxWidth }}
        >
          <div className="bg-white">
            <iframe
              src={src}
              title={`${slug} preview`}
              className="h-[calc(100vh-140px)] w-full sm:h-[calc(100vh-120px)]"
              sandbox="allow-scripts allow-same-origin allow-popups"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
