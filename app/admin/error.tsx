"use client";

import { useEffect } from "react";
import { AlertOctagon, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

/**
 * Next.js route-segment error boundary for everything under /admin. Without
 * this, an unexpected render error in any admin page (e.g. a future
 * Supabase/data edge case) would unmount the whole tree and briefly leave a
 * blank screen. This catches it and shows a recoverable fallback instead.
 */
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Admin] Unexpected error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface-off px-6 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
        <AlertOctagon className="h-7 w-7" />
      </span>
      <h1 className="text-xl font-bold text-ink">เกิดข้อผิดพลาดบางอย่าง</h1>
      <p className="max-w-md text-sm text-ink-soft">
        หน้านี้พบข้อผิดพลาดที่ไม่คาดคิด ลองกดปุ่มด้านล่างเพื่อลองใหม่อีกครั้ง
        หากยังพบปัญหา ให้ตรวจสอบว่าตั้งค่า Supabase (URL/Anon Key และตารางที่จำเป็น) ครบถ้วนแล้ว
      </p>
      <Button onClick={() => reset()} className="mt-2">
        <RotateCcw className="h-4 w-4" />
        ลองใหม่อีกครั้ง
      </Button>
    </div>
  );
}
