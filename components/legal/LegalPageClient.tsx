"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Handshake, ShieldAlert } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingContactButton } from "@/components/layout/FloatingContactButton";
import { Container } from "@/components/ui/Container";
import { AnimatedSection } from "@/components/ui/AnimatedSection";
import { cn } from "@/lib/utils";

const TOC = [
  { id: "license", label: "เงื่อนไขและสิทธิ์การใช้งาน", icon: BadgeCheck },
  { id: "support", label: "บริการสนับสนุนและช่วยเหลือ", icon: Handshake },
  { id: "refund", label: "นโยบายการคืนเงิน", icon: ShieldAlert },
] as const;

export function LegalPageClient() {
  return (
    <>
      <Navbar forceSolid />
      <main className="bg-white pb-24 pt-28 lg:pb-32 lg:pt-32">
        <Container className="max-w-3xl">
          <AnimatedSection>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-brand-blue"
            >
              <ArrowLeft className="h-4 w-4" />
              กลับหน้าแรก
            </Link>
            <span className="mt-6 mb-3 inline-block rounded-full bg-brand-gradient-soft px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-brand-blue">
              Policies
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              เงื่อนไข สิทธิ์การใช้งาน และนโยบาย
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-soft">
              สรุปสิทธิ์การใช้งาน Template, การสนับสนุนหลังการขาย และนโยบายการคืนเงินของคลังสินค้าดิจิตอล
              Dechasawat Group — อ่านก่อนซื้อเพื่อความเข้าใจตรงกันทั้งสองฝ่าย
            </p>
          </AnimatedSection>

          <nav
            aria-label="สารบัญนโยบาย"
            className="mt-10 grid gap-3 sm:grid-cols-3"
          >
            {TOC.map(({ id, label, icon: Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                className="flex items-start gap-3 rounded-xl2 border border-ink/10 bg-surface-off px-4 py-3 text-sm font-medium text-ink transition hover:border-brand-blue/35 hover:bg-white"
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
                <span>{label}</span>
              </a>
            ))}
          </nav>

          <div className="mt-14 space-y-14">
            <section id="license" className="scroll-mt-28">
              <SectionHeading
                eyebrow="01"
                title="เงื่อนไขและสิทธิ์การใช้งาน (Template License & Rights)"
              />
              <div className="mt-6 space-y-6">
                <PolicyCard title="สิทธิ์การใช้งานแบบอิสระ (Full Ownership & Freedom)">
                  เมื่อซื้อ Template นี้ไปแล้ว คุณจะได้รับสิทธิ์ขาดในการครอบครอง สามารถนำไปใช้งาน ดัดแปลง
                  แก้ไข โค้ด โครงสร้าง หรือนำไปต่อยอดและจำหน่ายต่อในรูปแบบของคุณเองได้ 100% โดยไม่มีข้อจำกัด
                  และไม่มีการเก็บค่าลิขสิทธิ์เพิ่ม
                </PolicyCard>
                <PolicyCard title="สิทธิ์เชิงพาณิชย์">
                  สามารถนำไปใช้สร้างเว็บไซต์ให้ลูกค้า หรือใช้ทำโปรเจกต์ธุรกิจส่วนตัวได้อย่างอิสระเต็มที่
                </PolicyCard>
              </div>
            </section>

            <section id="support" className="scroll-mt-28">
              <SectionHeading
                eyebrow="02"
                title="บริการสนับสนุนและช่วยเหลือ (Support & Setup Guarantee)"
              />
              <div className="mt-6 space-y-6">
                <PolicyCard title="ช่วยเหลือจนใช้งานได้จริง 100%">
                  หลังจากที่คุณรับไฟล์ไปแล้ว ทางเรายินดีดูแล ให้คำแนะนำ และช่วยเหลือแก้ไขปัญหาทางเทคนิคต่างๆ
                  จนกว่าคุณจะสามารถติดตั้งและรันเว็บไซต์ให้ใช้งานได้จริง 100%
                </PolicyCard>
                <PolicyCard title="การอัปเดตไฟล์">
                  รับประกันไฟล์ซอร์สโค้ดที่มีคุณภาพ หากมีข้อสงสัยหรือติดขัดตรงขั้นตอนไหน
                  สามารถติดต่อสอบถามเพื่อรับคำปรึกษาในการใช้งานได้ตลอด
                </PolicyCard>
              </div>
            </section>

            <section id="refund" className="scroll-mt-28">
              <SectionHeading
                eyebrow="03"
                title="นโยบายการรับประกันและเงื่อนไขการคืนเงิน (Refund & Return Policy)"
              />
              <div className="mt-6 space-y-6">
                <PolicyCard title="เงื่อนไขสินค้าดิจิทัล" tone="warn">
                  เนื่องจากสินค้าเป็นไฟล์ดิจิทัล (ซอร์สโค้ด Template) เมื่อทำการชำระเงินและจัดส่ง/ดาวน์โหลดไฟล์ให้เรียบร้อยแล้ว
                  ขอสงวนสิทธิ์ไม่รับเปลี่ยน หรือคืนเงินทุกกรณี
                </PolicyCard>
                <PolicyCard title="การรับประกันไฟล์เสียหาย">
                  หากพบปัญหาไฟล์ไม่ครบถ้วน ไฟล์เสียหาย หรือเกิดข้อผิดพลาดในการดาวน์โหลด
                  คุณสามารถแจ้งเพื่อให้ทางเราจัดส่งไฟล์ชุดใหม่ให้ได้ทันที
                </PolicyCard>
              </div>
            </section>
          </div>

          <div className="mt-16 rounded-xl2 border border-ink/10 bg-surface-off px-5 py-5 text-sm leading-relaxed text-ink-soft">
            มีคำถามเกี่ยวกับสิทธิ์การใช้งานหรือไฟล์ที่ได้รับ?{" "}
            <Link href="/#contact" className="font-semibold text-brand-blue hover:underline">
              ติดต่อทีมงาน
            </Link>{" "}
            หรือเลือกสินค้าจาก{" "}
            <Link href="/store" className="font-semibold text-brand-blue hover:underline">
              คลังสินค้าดิจิตอล
            </Link>
          </div>
        </Container>
      </main>
      <Footer />
      <FloatingContactButton />
    </>
  );
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="border-b border-ink/10 pb-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-blue">{eyebrow}</p>
      <h2 className="mt-2 text-xl font-bold tracking-tight text-ink sm:text-2xl">{title}</h2>
    </div>
  );
}

function PolicyCard({
  title,
  children,
  tone = "default",
}: {
  title: string;
  children: ReactNode;
  tone?: "default" | "warn";
}) {
  return (
    <div
      className={cn(
        "rounded-xl2 border px-5 py-5",
        tone === "warn"
          ? "border-amber-200 bg-amber-50/70"
          : "border-ink/10 bg-white shadow-soft"
      )}
    >
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft sm:text-[15px]">{children}</p>
    </div>
  );
}
