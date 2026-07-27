import type { Metadata } from "next";
import { AdminLayoutShell } from "@/components/admin/AdminLayoutShell";

// The admin dashboard is internal tooling: keep it out of search results
// entirely, regardless of the public site's indexing rules.
export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminLayoutShell>{children}</AdminLayoutShell>;
}
