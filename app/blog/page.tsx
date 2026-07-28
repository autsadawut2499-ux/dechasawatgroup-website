import type { Metadata } from "next";
import { BlogListPageClient } from "@/components/blog/BlogListPageClient";
import { SITE_URL, SITE_NAME, buildSocialMetadata } from "@/lib/seo";

const TITLE = "บทความ & ข่าวสาร";
const DESCRIPTION = `บทความ ข่าวสาร และเคล็ดลับด้านการพัฒนาเว็บไซต์และแพลตฟอร์มออนไลน์จาก ${SITE_NAME}`;
const PAGE_URL = `${SITE_URL}/blog`;

const social = buildSocialMetadata({
  title: `${TITLE} | ${SITE_NAME}`,
  description: DESCRIPTION,
  url: PAGE_URL,
});

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: social.openGraph,
  twitter: social.twitter,
};

export default function BlogListPage() {
  return <BlogListPageClient />;
}
