import { NextResponse } from "next/server";
import { pricingPlans } from "@/lib/pricing";

export async function GET() {
  return NextResponse.json({
    ok: true,
    plans: pricingPlans,
  });
}
