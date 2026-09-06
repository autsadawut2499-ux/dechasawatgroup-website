import type { Metadata } from "next";
import { Suspense } from "react";
import { EbookOpenClient } from "@/components/ebook/EbookOpenClient";
import { SITE_NAME } from "@/lib/seo";
import { Loader2 } from "lucide-react";

interface PageProps {
  params: { id: string };
}

export const metadata: Metadata = {
  title: `อ่าน E-Book | ${SITE_NAME}`,
  robots: { index: false, follow: false },
};

export default function EbookOpenPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0a0f1e]">
          <Loader2 className="h-8 w-8 animate-spin text-brand-blue-light" />
        </div>
      }
    >
      <EbookOpenClient id={params.id} />
    </Suspense>
  );
}
