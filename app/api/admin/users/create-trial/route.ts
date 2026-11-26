import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { getPocketBase } from "@/lib/pocketbase/client";

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const admin = await getUserFromCookie();
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const pb = await getAuthenticatedPocketBase();

    // Verify admin role
    const adminRoles = await pb.collection("admin_user_roles").getList(1, 1, {
      filter: `user_id = "${admin.id}" && status = "active"`,
    });
    if (adminRoles.items.length === 0) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { name, email, password, trialDays = 14 } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    // Calculate trial expiry
    const trialExpiry = new Date();
    trialExpiry.setDate(trialExpiry.getDate() + trialDays);

    // Use admin PocketBase to create user (bypasses email verification)
    const adminPb = getPocketBase();
    // Authenticate as PocketBase superuser to create users
    const pbAdminEmail = process.env.PB_ADMIN_EMAIL;
    const pbAdminPassword = process.env.PB_ADMIN_PASSWORD;

    if (pbAdminEmail && pbAdminPassword) {
      try {
        await adminPb.admins.authWithPassword(pbAdminEmail, pbAdminPassword);
      } catch {
        // Fall through to regular create
      }
    }

    const newUser = await pb.collection("users").create({
      email,
      password,
      passwordConfirm: password,
      name,
      plan_type: "trial",
      status: "active",
      trial_expiry: trialExpiry.toISOString(),
      emailVisibility: true,
      verified: true,
    });

    return NextResponse.json({
      success: true,
      message: `Trial user created. Trial expires on ${trialExpiry.toLocaleDateString('en-IN')}.`,
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        plan_type: newUser.plan_type,
        trial_expiry: newUser.trial_expiry,
      },
    });
  } catch (error: any) {
    console.error("Error creating trial user:", error);
    const msg = error?.response?.data
      ? JSON.stringify(error.response.data)
      : error.message || "Failed to create trial user";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
