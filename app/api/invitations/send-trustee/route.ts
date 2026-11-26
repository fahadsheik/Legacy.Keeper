import { getPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { NextResponse } from "next/server";
import { z } from "zod";

const trusteeInvitationSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  relationship: z.string().min(1, "Relationship is required"),
  phone: z.string().optional(),
  approval_type: z.string().min(1, "Approval type is required"),
});

export async function POST(request: Request) {
  try {
    const user = await getUserFromCookie();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = trusteeInvitationSchema.parse(body);

    const pb = getPocketBase();

    // Check if trustee with this email already exists for this user
    let existingTrustee = null;
    try {
      const results = await pb.collection("trustees").getFullList({
        filter: `user_id = "${user.id}" && email = "${validatedData.email}"`,
      });
      existingTrustee = results[0] ?? null;
    } catch { /* not found */ }

    if (existingTrustee) {
      if (existingTrustee.status === "pending") {
        return NextResponse.json(
          { error: "An invitation has already been sent to this email address" },
          { status: 400 }
        );
      } else if (existingTrustee.status === "accepted") {
        return NextResponse.json(
          { error: "This person is already a trustee" },
          { status: 400 }
        );
      }
    }

    // Generate unique invitation token
    const invitationToken = crypto.randomUUID() + "-" + Date.now().toString(36);

    const trustee = await pb.collection("trustees").create({
      user_id: user.id,
      name: validatedData.name,
      email: validatedData.email,
      relationship: validatedData.relationship,
      phone: validatedData.phone,
      approval_type: validatedData.approval_type,
      status: "pending",
      invitation_token: invitationToken,
      invitation_sent_at: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Trustee invitation sent successfully",
        trustee: {
          id: trustee.id,
          name: trustee.name,
          email: trustee.email,
          status: trustee.status,
          invitation_sent_at: trustee.invitation_sent_at,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Trustee invitation error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}