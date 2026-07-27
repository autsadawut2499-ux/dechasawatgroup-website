import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

// A local font is loaded explicitly (rather than relying on next/og's bundled
// default) because the bundled font path resolution has a known bug on
// Windows dev machines (vercel/next.js#77164). Bundling our own .woff file
// also keeps image generation fully offline/deterministic.
async function loadInterBold() {
  const fontPath = join(process.cwd(), "assets/fonts/Inter-Bold.woff");
  return readFile(fontPath);
}

export default async function Icon() {
  const fontData = await loadInterBold();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 8,
          background: "linear-gradient(135deg, #3B6EF6 0%, #A78BFA 100%)",
          color: "#ffffff",
          fontSize: 20,
          fontFamily: "Inter",
        }}
      >
        D
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Inter", data: fontData, weight: 700, style: "normal" }],
    }
  );
}
