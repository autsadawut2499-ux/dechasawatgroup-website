import type { Metadata } from "next";
import { LegalPageClient } from "@/components/legal/LegalPageClient";
import { SITE_URL, SITE_NAME, buildSocialMetadata } from "@/lib/seo";

const TITLE = "เงื่อนไขและสิทธิ์การใช้งาน & นโยบายการคืนเงิน";
const DESCRIPTION =
  "เงื่อนไขสิทธิ์การใช้งาน Template (Full Ownership), บริการสนับสนุนหลังการขาย และนโยบายการคืนเงินสินค้าดิจิทัลของ Dechasawat Group";
const PAGE_URL = `${SITE_URL}/legal`;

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

export default function LegalPage() {
  return <LegalPageClient />;
}
