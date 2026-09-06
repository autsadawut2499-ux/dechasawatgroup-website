import type { Metadata } from "next";
import { EbookListClient } from "@/components/ebook/EbookListClient";
import { SITE_URL, SITE_NAME, buildSocialMetadata } from "@/lib/seo";

const TITLE = "E-BOOK";
const DESCRIPTION = `รวม E-Book และสื่อความรู้ด้านเว็บไซต์ แพลตฟอร์มออนไลน์ และดิจิทัล จาก ${SITE_NAME}`;
const PAGE_URL = `${SITE_URL}/ebook`;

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

export default function EbookPage() {
  return <EbookListClient />;
}
