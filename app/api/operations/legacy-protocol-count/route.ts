import { NextResponse } from "next/server";
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";

export const dynamic = "force-dynamic";

/**
 * GET /api/operations/legacy-protocol-count
 *
 * Returns the count of legacy_protocols records with a pending status
 * (reported or certificate_uploaded) that require superadmin action.
 *
 * Requirements: 2.1
 */
export async function GET() {
  try {
    const pb = await getAuthenticatedPocketBase();

    const result = await pb.collection("legacy_protocols").getList(1, 1, {
      filter: `protocol_status = "reported" || protocol_status = "certificate_uploaded"`,
      fields: "id",
    });

    return NextResponse.json({ count: result.totalItems });
  } catch (err) {
    console.error("[legacy-protocol-count] Failed to fetch count:", err);
    // Return 0 on error so the sidebar degrades gracefully
    return NextResponse.json({ count: 0 });
  }
}
