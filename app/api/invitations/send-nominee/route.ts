import { getPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { NextResponse } from "next/server";
import { z } from "zod";

const nomineeInvitationSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  relationship: z.string().min(1, "Relationship is required"),
  phone: z.string().optional(),
  access_categories: z.array(z.string()).default([]),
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
    const validatedData = nomineeInvitationSchema.parse(body);

    const pb = getPocketBase();

    // Check if nominee with this email already exists for this user
    let existingNominee = null;
    try {
      const results = await pb.collection("nominees").getFullList({
        filter: `user_id = "${user.id}" && email = "${validatedData.email}"`,
      });
      existingNominee = results[0] ?? null;
    } catch { /* not found */ }

    if (existingNominee) {
      if (existingNominee.status === "pending") {
        return NextResponse.json(
          { error: "An invitation has already been sent to this email address" },
          { status: 400 }
        );
      } else if (existingNominee.status === "accepted") {
        return NextResponse.json(
          { error: "This person is already a nominee" },
          { status: 400 }
        );
      }
    }

    // Generate unique invitation token
    const invitationToken = crypto.randomUUID() + "-" + Date.now().toString(36);

    const nominee = await pb.collection("nominees").create({
      user_id: user.id,
      name: validatedData.name,
      email: validatedData.email,
      relationship: validatedData.relationship,
      phone: validatedData.phone,
      access_categories: validatedData.access_categories,
      status: "pending",
      invitation_token: invitationToken,
      invitation_sent_at: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Nominee invitation sent successfully",
        nominee: {
          id: nominee.id,
          name: nominee.name,
          email: nominee.email,
          status: nominee.status,
          access_categories: nominee.access_categories,
          invitation_sent_at: nominee.invitation_sent_at,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Nominee invitation error:", error);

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