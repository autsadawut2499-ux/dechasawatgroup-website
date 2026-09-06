import { NextRequest, NextResponse } from "next/server";
import { listEbookOrders } from "@/lib/ebooksApi";

export async function GET(request: NextRequest) {
  try {
    const ebookId = request.nextUrl.searchParams.get("ebook_id") || undefined;
    const orders = await listEbookOrders(ebookId);
    return NextResponse.json({ orders });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load orders";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
