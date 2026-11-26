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

    const { featureId, name, description, category, ab_test_group } = await req.json();

    if (!featureId) {
      return NextResponse.json({ error: "Feature ID is required" }, { status: 400 });
    }

    // Update feature
    const feature = await pb.collection("feature_flags").update(featureId, {
      name,
      description,
      category,
      ab_test_group,
    });

    return NextResponse.json({
      success: true,
      message: "Feature updated successfully",
      feature,
    });
  } catch (error: any) {
    console.error("Error updating feature:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update feature" },
      { status: 500 }
    );
  }
}
