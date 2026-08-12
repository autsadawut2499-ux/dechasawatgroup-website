import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, XCircle } from "lucide-react";
import { StoreShell } from "@/components/store/StoreShell";
import { Container } from "@/components/ui/Container";
import { SITE_NAME, SITE_URL, buildSocialMetadata } from "@/lib/seo";

const TITLE = "ยกเลิกการชำระเงิน";
const DESCRIPTION = `ยกเลิก Checkout ของ ${SITE_NAME} Digital Store`;
const PAGE_URL = `${SITE_URL}/store/checkout/cancel`;

const social = buildSocialMetadata({
  title: `${TITLE} | ${SITE_NAME}`,
  description: DESCRIPTION,
  url: PAGE_URL,
});

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: false, follow: false },
  openGraph: social.openGraph,
  twitter: social.twitter,
};

interface CancelPageProps {
  searchParams: { slug?: string; order_id?: string };
}

export default function StoreCheckoutCancelPage({ searchParams }: CancelPageProps) {
  const slug = (searchParams.slug || "").trim();
  const backHref = slug ? `/store/${slug}` : "/store";

  return (
    <StoreShell>
      <main className="pb-24 pt-32">
        <Container className="max-w-xl">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-white/55 hover:text-brand-blue-light"
          >
            <ArrowLeft className="h-4 w-4" />
            กลับไปหน้ารายละเอียดสินค้า
          </Link>

          <div className="mt-10 rounded-xl2 border border-white/10 bg-luxury-charcoal/90 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <XCircle className="h-8 w-8 text-white/45" />
              <h1 className="text-2xl font-bold text-white">ยกเลิกการชำระเงิน</h1>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/65">
              คุณออกจากหน้า Stripe Checkout ก่อนชำระเงินเสร็จ — ยังไม่มีการหักเงิน
              สามารถกลับไปสั่งซื้อใหม่ได้ทุกเมื่อ
            </p>
            {searchParams.order_id ? (
              <p className="mt-3 text-xs text-white/40">
                ออเดอร์ค้าง: <span className="font-mono">{searchParams.order_id}</span>
              </p>
            ) : null}

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={backHref}
                className="inline-flex items-center justify-center rounded-xl bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-blue-light"
              >
                ลองชำระเงินอีกครั้ง
              </Link>
              <Link
                href="/store"
                className="inline-flex items-center justify-center rounded-xl border border-white/15 px-5 py-2.5 text-sm font-medium text-white/80 transition hover:border-brand-blue/40"
              >
                กลับหน้าร้าน
              </Link>
            </div>
          </div>
        </Container>
      </main>
    </StoreShell>
  );
}
