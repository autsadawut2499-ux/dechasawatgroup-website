import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Website Templates",
  description: "เทมเพลตเว็บไซต์สำเร็จรูปสำหรับธุรกิจของคุณ",
};

export default function TemplatesPage() {
  return (
    <>
      <Navbar theme="dark" forceSolid />
      <main className="flex min-h-screen items-center justify-center bg-[#050A1C] px-6 py-40">
        <Container className="max-w-2xl text-center">
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] px-8 py-14 shadow-[0_0_60px_-20px_rgba(59,110,246,0.25)] backdrop-blur-xl sm:px-14">
            <h1 className="text-3xl font-bold text-white sm:text-4xl">
              Website Templates
            </h1>
            <p className="mt-4 text-lg text-white/60">
              คอลเลกชันเทมเพลตเว็บไซต์คุณภาพสูงกำลังจะมาถึง
            </p>
            <p className="mt-2 text-sm text-white/40">เร็ว ๆ นี้</p>
            <a
              href="/"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-brand-gradient px-6 py-3 text-sm font-semibold text-white shadow-card transition-all duration-300 hover:shadow-glow"
            >
              <ArrowLeft className="h-4 w-4" />
              กลับหน้าแรก
            </a>
          </div>
        </Container>
      </main>
      <Footer theme="dark" />
    </>
  );
}
