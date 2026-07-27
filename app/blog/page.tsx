import type { Metadata } from "next";
import { BlogListPageClient } from "@/components/blog/BlogListPageClient";
import { SITE_URL, SITE_NAME } from "@/lib/seo";

const TITLE = "บทความ & ข่าวสาร";
const DESCRIPTION = `บทความ ข่าวสาร และเคล็ดลับด้านการพัฒนาเว็บไซต์และแพลตฟอร์มออนไลน์จาก ${SITE_NAME}`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/blog` },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/blog`,
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
  },
};

export default function BlogListPage() {
  return <BlogListPageClient />;
}
