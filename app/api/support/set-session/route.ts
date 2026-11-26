import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";

export const dynamic = "force-dynamic";

function isSupportRole(role?: string): boolean {
  if (!role) return false;
  return role.trim().toLowerCase() === "support agent";
}

export async function POST(req: NextRequest) {
  try {
    const { token, record } = await req.json();
    if (!token || !record) return NextResponse.json({ error: "Missing token or record" }, { status: 400 });

    const pb = await getAuthenticatedPocketBase();
    const roles = await pb.collection("admin_user_roles").getFullList({
      filter: `user_id = "${record.id}" && status = "active"`,
    });

    if (!roles.some(r => isSupportRole(r.admin_role))) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const cookieStore = await cookies();
    cookieStore.set("support_auth", JSON.stringify({ token, record }), {
      path: "/", maxAge: 604800, httpOnly: false, secure: false, sameSite: "lax",
    });
    cookieStore.set("pb_auth", JSON.stringify({ token, record }), {
      path: "/", maxAge: 604800, httpOnly: false, secure: false, sameSite: "lax",
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[support/set-session]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
