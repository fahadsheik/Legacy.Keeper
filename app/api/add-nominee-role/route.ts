import { NextRequest, NextResponse } from "next/server";
import { getPocketBase } from "@/lib/pocketbase/client";

export async function POST(request: NextRequest) {
  try {
    const { nomineeId } = await request.json();
    if (!nomineeId) {
      return NextResponse.json({ error: "Missing nomineeId" }, { status: 400 });
    }
    const pb = getPocketBase();

    // Get nominee details
    let nominee: Record<string, unknown>;
    try {
      nominee = await pb.collection("nominees").getOne(nomineeId);
    } catch {
      return NextResponse.json({ error: "Nominee not found" }, { status: 404 });
    }

    if (nominee.status !== "accepted") {
      return NextResponse.json({ error: "Nominee must accept the request first" }, { status: 400 });
    }

    // Get nominee user by email
    const users = await pb.collection("users").getFullList({
      filter: `email = "${nominee.email}"`,
    });
    if (!users.length) {
      return NextResponse.json({ error: "Nominee user not found" }, { status: 404 });
    }
    const user = users[0];

    // Get nominee role
    const roles = await pb.collection("roles").getFullList({
      filter: 'name = "nominee"',
    });
    if (!roles.length) {
      return NextResponse.json({ error: "Nominee role not found" }, { status: 404 });
    }
    const role = roles[0];

    // Add to user_roles
    await pb.collection("user_roles").create({
      user_id: user.id,
      role_id: role.id,
      related_user_id: nominee.user_id,
    });

    // Update nominee status
    await pb.collection("nominees").update(nomineeId, { status: "added" });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in add-nominee-role:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
