"use client";

import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { useContactMessagesSync } from "@/hooks/useContactMessagesSync";
import { usePathname } from "next/navigation";

/**
 * Shared admin chrome (guard + sidebar). Page transitions intentionally do
 * NOT use AnimatePresence mode="wait" around the App Router `{children}` —
 * that pattern fights Next.js layout remounts and left Layout Customizer /
 * Contact Messages blank until a hard refresh.
 */
export function AdminLayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <AdminGuard>
      <AdminShellBody>{children}</AdminShellBody>
    </AdminGuard>
  );
}

function AdminShellBody({ children }: { children: React.ReactNode }) {
  // One shared contact-messages sync for the whole admin shell (sidebar badge
  // + messages page) so tab switches reuse the same cache instead of flashing
  // empty and re-subscribing from scratch.
  useContactMessagesSync();

  return (
    <div className="min-h-screen bg-surface-off">
      <AdminSidebar />
      <div className="pl-72">
        <div className="p-8">{children}</div>
      </div>
    </div>
  );
}
