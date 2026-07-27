import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { fetchSiteSettings } from "@/lib/siteSettingsApi";
import { isSupabaseConfigured } from "@/lib/supabaseClient";

export const alt = "DechasawatGroup - Web Development & Ready-to-use Software, Khon Kaen";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
// This route reads the admin-managed Services background image from
// Supabase, so it can't stay a build-time-only static file: without a
// revalidate window, it would freeze at whatever photo was set when the
// site was last deployed. Regenerating hourly keeps it reasonably fresh
// without hitting Supabase on every single social-media crawler request.
export const revalidate = 3600;

// Text kept in English so the bundled Latin-only Inter font renders every
// glyph correctly. Thai copy lives in the real page metadata/description
// used for search results. A local font file is loaded explicitly (rather
// than relying on next/og's bundled default) to avoid a known Windows
// font-path bug in @vercel/og (vercel/next.js#77164) and to keep image
// generation fully offline/deterministic.
async function loadFonts() {
  const dir = join(process.cwd(), "assets/fonts");
  const [regular, bold] = await Promise.all([
    readFile(join(dir, "Inter-Regular.woff")),
    readFile(join(dir, "Inter-Bold.woff")),
  ]);
  return { regular, bold };
}

/**
 * The homepage "Our Services" background slider is admin-managed (uploaded
 * to Supabase Storage via /admin/layout-customizer, stored in
 * `site_settings.content.services.backgroundImages`). We reuse the first
 * configured photo as a live backdrop for this shared-link preview image, so
 * social previews (Facebook, LINE, etc.) reflect whatever showcase photo is
 * currently set, instead of a plain static placeholder. Falls back to a
 * flat gradient (no photo) if none is configured yet or Supabase is
 * unreachable, so the OG image never breaks.
 */
async function getShowcaseBackgroundUrl(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const settings = await fetchSiteSettings();
    const images = settings?.services?.backgroundImages ?? [];
    return images.length > 0 ? images[0] : null;
  } catch (err) {
    console.warn("[opengraph-image] Failed to load a Services background image from Supabase:", err);
    return null;
  }
}

export default async function OpengraphImage() {
  const [{ regular, bold }, backgroundImageUrl] = await Promise.all([
    loadFonts(),
    getShowcaseBackgroundUrl(),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          display: "flex",
          background: "linear-gradient(135deg, #0A0E1A 0%, #131A2C 55%, #1B1E27 100%)",
          fontFamily: "Inter",
        }}
      >
        {backgroundImageUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- rendered server-side by next/og (Satori), not a browser <img> */}
            <img
              src={backgroundImageUrl}
              alt=""
              width={size.width}
              height={size.height}
              style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" }}
            />
            {/* Dark gradient overlay keeps the brand text readable on top of any photo, matching the live Services section slider. */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                background:
                  "linear-gradient(135deg, rgba(10,14,26,0.88) 0%, rgba(19,26,44,0.82) 55%, rgba(27,30,39,0.92) 100%)",
              }}
            />
          </>
        ) : null}

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "center",
            width: "100%",
            padding: "80px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 48 }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "linear-gradient(135deg, #3B6EF6 0%, #A78BFA 100%)",
                fontSize: 30,
                fontWeight: 700,
                color: "#ffffff",
              }}
            >
              D
            </div>
            <div style={{ display: "flex", fontSize: 34, fontWeight: 700, color: "#ffffff" }}>
              Dechasawat
              <span style={{ color: "#8DA8FF" }}>Group</span>
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 54, fontWeight: 700, lineHeight: 1.25, maxWidth: 920, color: "#ffffff" }}>
            Web Development & Ready-to-use Software
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 24,
              fontSize: 28,
              fontWeight: 400,
              color: "rgba(255,255,255,0.65)",
              maxWidth: 880,
            }}
          >
            Custom Websites, Platforms & E-commerce — Based in Khon Kaen, Thailand
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: regular, weight: 400, style: "normal" },
        { name: "Inter", data: bold, weight: 700, style: "normal" },
      ],
    }
  );
}
