import { NextResponse } from "next/server";
import { getPocketBase } from "@/lib/pocketbase/client";
import type { PricingResponse } from "@/types/pricing";

// GET - Fetch all pricing plans
export async function GET(): Promise<
  NextResponse<PricingResponse | { error: string }>
> {
  try {
    const pb = getPocketBase();

    const result = await pb.collection("pricing_plan").getList(1, 200, {
      filter: 'is_active = true',
      sort: "sort_order,-created",
    });

    const response: PricingResponse = {
      pricing: result.items as any[],
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error in GET /api/pricing:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
