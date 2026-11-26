import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const admin = await getUserFromCookie();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const pb = await getAuthenticatedPocketBase();

    // Verify admin role
    const adminRoles = await pb.collection("admin_user_roles").getList(1, 1, {
      filter: `user_id = "${admin.id}" && status = "active"`,
    });

    if (adminRoles.items.length === 0) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { featureId, rolloutPercentage, targetGroups, releaseNotes } = await req.json();

    if (!featureId) {
      return NextResponse.json({ error: "Feature ID is required" }, { status: 400 });
    }

    // Update feature with rollout information
    const feature = await pb.collection("feature_flags").update(featureId, {
      rollout_percentage: parseInt(rolloutPercentage) || 100,
      target_groups: targetGroups || "",
      release_notes: releaseNotes || "",
      status: "enabled",
    });

    return NextResponse.json({
      success: true,
      message: "Feature rolled out successfully",
      feature,
    });
  } catch (error: any) {
    console.error("Error rolling out feature:", error);
    return NextResponse.json(
      { error: error.message || "Failed to roll out feature" },
      { status: 500 }
    );
  }
}
