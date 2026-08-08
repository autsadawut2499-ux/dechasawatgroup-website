import type { Metadata } from "next";
import { StorePageClient } from "@/components/store/StorePageClient";
import { SITE_URL, SITE_NAME, buildSocialMetadata } from "@/lib/seo";

const TITLE = "คลังสินค้าดิจิตอล";
const DESCRIPTION = `ร้านขาย Web Apps, Plugins, Tools และ PWA จาก ${SITE_NAME} — ค้นหา เลือกซื้อ และเข้าถึงจากคลังสินค้าของคุณได้หลังชำระเงิน`;
const PAGE_URL = `${SITE_URL}/store`;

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

export default function StorePage() {
  return <StorePageClient />;
}
