import { NextRequest, NextResponse } from "next/server";
import { getPocketBase } from "@/lib/pocketbase/client";
import type { SinglePricingResponse } from "@/types/pricing";

// GET - Fetch single pricing plan by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse<SinglePricingResponse | { error: string }>> {
  try {
    const { id } = await params;
    const pb = getPocketBase();

    let pricing: any;
    try {
      pricing = await pb.collection("pricing_plan").getOne(id, {
        filter: 'is_active = true',
      });
    } catch (error: any) {
      if (error?.status === 404) {
        return NextResponse.json({ error: "Pricing plan not found" }, { status: 404 });
      }
      console.error("Error fetching pricing:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const response: SinglePricingResponse = { pricing };
    return NextResponse.json(response);
  } catch (error) {
    console.error("Error in GET /api/pricing/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
