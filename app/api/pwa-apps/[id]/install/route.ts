import { NextRequest, NextResponse } from "next/server";
import { recordPwaInstall } from "@/lib/pwaApps";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function POST(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await recordPwaInstall(params.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "เกิดข้อผิดพลาด";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
