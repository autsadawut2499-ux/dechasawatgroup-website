import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: `AI Web Generator`,
  description: `สร้างเว็บไซต์สำเร็จรูปด้วย AI แบบ Single-file HTML พร้อม Custom Slug และ Subdomain ของคุณเองจาก ${SITE_NAME}`,
  robots: { index: true, follow: true },
};

export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
