import type { Metadata } from "next";
import { AppStoreClient } from "@/components/appstore/AppStoreClient";
import { SITE_URL, SITE_NAME, buildSocialMetadata } from "@/lib/seo";

const TITLE = "APP STORE";
const DESCRIPTION = `รวมเว็บแอป (PWA) สำเร็จรูปพร้อมติดตั้งใช้งานจาก ${SITE_NAME} — เปิดใช้ได้ทันทีบนมือถือและเดสก์ท็อป`;
const PAGE_URL = `${SITE_URL}/appstore`;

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

export default function AppStorePage() {
  return <AppStoreClient />;
}
