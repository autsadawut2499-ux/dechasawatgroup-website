import { promises as fs } from "fs";
import path from "path";

const SITES_DIR = path.join(process.cwd(), "private", "generated-sites");

async function ensureDir() {
  try {
    await fs.mkdir(SITES_DIR, { recursive: true });
  } catch {
    // ignored
  }
}

function filePath(slug: string) {
  return path.join(SITES_DIR, `${slug}.html`);
}

export async function saveGeneratedSite(slug: string, html: string) {
  await ensureDir();
  await fs.writeFile(filePath(slug), html, "utf-8");
}

export async function getGeneratedSite(slug: string): Promise<string | null> {
  try {
    return await fs.readFile(filePath(slug), "utf-8");
  } catch {
    return null;
  }
}

export async function listGeneratedSites(): Promise<string[]> {
  await ensureDir();
  const files = await fs.readdir(SITES_DIR);
  return files
    .filter((f) => f.endsWith(".html"))
    .map((f) => f.replace(/\.html$/, ""));
}
