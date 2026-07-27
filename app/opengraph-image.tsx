import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "DechasawatGroup - Web Development & Ready-to-use Software, Khon Kaen";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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

export default async function OpengraphImage() {
  const { regular, bold } = await loadFonts();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0A0E1A 0%, #131A2C 55%, #1B1E27 100%)",
          padding: "80px",
          fontFamily: "Inter",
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
