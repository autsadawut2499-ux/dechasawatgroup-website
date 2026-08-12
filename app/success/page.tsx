import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Download, XCircle } from "lucide-react";
import { StoreShell } from "@/components/store/StoreShell";
import { Container } from "@/components/ui/Container";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { resolveLocalDownload, resolveRemoteDownloadUrl } from "@/lib/storeDownload";
import { SITE_NAME, SITE_URL, buildSocialMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

const TITLE = "ชำระเงินสำเร็จ";
const DESCRIPTION = `Guest checkout สำเร็จ — ดาวน์โหลดไฟล์ Template จาก ${SITE_NAME}`;
const PAGE_URL = `${SITE_URL}/success`;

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

interface SuccessPageProps {
  searchParams: { session_id?: string };
}

export default async function GuestCheckoutSuccessPage({ searchParams }: SuccessPageProps) {
  const sessionId = (searchParams.session_id || "").trim();

  let paid = false;
  let productName = "";
  let productSlug = "";
  let hasDownload = false;
  let error: string | null = null;

  if (!sessionId) {
    error = "ไม่พบ session_id ใน URL — กรุณาชำระเงินผ่าน Stripe Checkout อีกครั้ง";
  } else if (!isStripeConfigured()) {
    error = "ระบบ Stripe ยังไม่ได้ตั้งค่าบนเซิร์ฟเวอร์";
  } else {
    try {
      const stripe = getStripe();
      const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: ["line_items"],
      });

      paid = session.payment_status === "paid";
      productSlug = session.metadata?.product_slug?.trim() || "";
      productName =
        session.line_items?.data?.[0]?.description ||
        session.metadata?.product_slug ||
        "Template";

      if (paid) {
        const local = productSlug ? resolveLocalDownload(productSlug) : null;
        const remote = await resolveRemoteDownloadUrl(
          session.metadata?.product_id || null,
          productSlug || null
        );
        hasDownload = Boolean(local || (remote && /^https?:\/\//i.test(remote)));
      }
    } catch (err) {
      error = err instanceof Error ? err.message : "ตรวจสอบสถานะกับ Stripe ไม่สำเร็จ";
    }
  }

  return (
    <StoreShell>
      <main className="pb-24 pt-32">
        <Container className="max-w-lg">
          <Link
            href="/store"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-white/55 hover:text-brand-blue-light"
          >
            <ArrowLeft className="h-4 w-4" />
            กลับไปหน้าร้าน
          </Link>

          <div className="mt-10 rounded-2xl border border-white/10 bg-luxury-charcoal px-6 py-8 text-center sm:px-8">
            {error ? (
              <>
                <XCircle className="mx-auto h-12 w-12 text-red-400/80" />
                <h1 className="mt-4 text-2xl font-bold text-white">ตรวจสอบไม่สำเร็จ</h1>
                <p className="mt-3 text-sm leading-relaxed text-white/60">{error}</p>
              </>
            ) : !paid ? (
              <>
                <XCircle className="mx-auto h-12 w-12 text-amber-400/80" />
                <h1 className="mt-4 text-2xl font-bold text-white">ยังไม่พบการชำระเงิน</h1>
                <p className="mt-3 text-sm leading-relaxed text-white/60">
                  Session นี้ยังไม่ได้อยู่ในสถานะ Paid — หากเพิ่งจ่ายไป ให้รีเฟรชหน้านี้สักครู่
                </p>
              </>
            ) : (
              <>
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
                <h1 className="mt-4 text-2xl font-bold text-white">ชำระเงินสำเร็จ</h1>
                <p className="mt-3 text-sm leading-relaxed text-white/65">
                  ขอบคุณที่ซื้อ{" "}
                  <span className="font-semibold text-white">{productName}</span>
                  <br />
                  กดปุ่มด้านล่างเพื่อดาวน์โหลดไฟล์ได้ทันที (Guest Checkout — ไม่ต้องเข้าสู่ระบบ)
                </p>

                {hasDownload ? (
                  <a
                    href={`/api/download?session_id=${encodeURIComponent(sessionId)}`}
                    className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-blue px-6 py-4 text-base font-semibold text-white transition hover:bg-brand-blue-light"
                  >
                    <Download className="h-5 w-5" />
                    ดาวน์โหลดไฟล์
                  </a>
                ) : (
                  <div className="mt-8 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-left text-sm text-amber-100">
                    จ่ายสำเร็จแล้ว แต่ยังไม่พบไฟล์ — แอดมินควรวางไฟล์ที่{" "}
                    <code className="text-amber-50">
                      private/store-downloads/{productSlug || "slug"}.zip
                    </code>{" "}
                    หรือใส่ Source File URL ในสินค้า
                  </div>
                )}
              </>
            )}
          </div>
        </Container>
      </main>
    </StoreShell>
  );
}
