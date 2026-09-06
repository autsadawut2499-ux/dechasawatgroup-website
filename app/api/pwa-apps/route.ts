import { NextResponse } from "next/server";
import { listPublishedPwaApps } from "@/lib/pwaApps";

// Catalog changes whenever an admin publishes/unpublishes an app.
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export async function GET() {
  try {
    const apps = await listPublishedPwaApps();
    return NextResponse.json({ apps });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load apps";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
