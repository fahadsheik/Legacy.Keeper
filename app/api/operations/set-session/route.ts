import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";

export const dynamic = "force-dynamic";

const OPS_ROLES = ["Operations Manager"];

function isOpsRole(role?: string): boolean {
  if (!role) return false;
  return role.trim().toLowerCase() === "operations manager";
}

export async function POST(req: NextRequest) {
  try {
    const { token, record } = await req.json();
    if (!token || !record) {
      return NextResponse.json({ error: "Missing token or record" }, { status: 400 });
    }

    const pb = await getAuthenticatedPocketBase();
    const roles = await pb.collection("admin_user_roles").getFullList({
      filter: `user_id = "${record.id}" && status = "active"`,
    });

    const hasOpsRole = roles.some(r => isOpsRole(r.admin_role));
    if (!hasOpsRole) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const cookieStore = await cookies();

    // Set a dedicated ops session cookie (separate from pb_auth)
    cookieStore.set("ops_auth", JSON.stringify({ token, record }), {
      path: "/",
      maxAge: 604800, // 7 days
      httpOnly: false,
      secure: false,
      sameSite: "lax",
    });

    // Also set pb_auth so PocketBase SDK works in server components
    cookieStore.set("pb_auth", JSON.stringify({ token, record }), {
      path: "/",
      maxAge: 604800,
      httpOnly: false,
      secure: false,
      sameSite: "lax",
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[operations/set-session]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
