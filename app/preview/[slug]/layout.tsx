import type { Metadata } from "next";

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  return {
    title: `Preview ${params.slug}`,
    robots: { index: false, follow: false },
  };
}

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
