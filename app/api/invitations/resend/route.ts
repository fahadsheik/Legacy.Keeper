import { getPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { NextResponse } from "next/server";
import { z } from "zod";

const resendInvitationSchema = z.object({
  type: z.enum(["trustee", "nominee"]),
  id: z.string(),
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
    const { type, id } = resendInvitationSchema.parse(body);

    const collectionName = type === "trustee" ? "trustees" : "nominees";
    const pb = getPocketBase();

    // Get the existing record (ensure user owns it)
    let record: Record<string, unknown>;
    try {
      record = await pb.collection(collectionName).getOne(id);
    } catch {
      return NextResponse.json(
        { error: "Record not found or access denied" },
        { status: 404 }
      );
    }

    if (record.user_id !== user.id) {
      return NextResponse.json(
        { error: "Record not found or access denied" },
        { status: 404 }
      );
    }

    // Check if invitation can be resent
    if (record.status === "accepted") {
      return NextResponse.json(
        { error: "Cannot resend invitation - already accepted" },
        { status: 400 }
      );
    }

    // Generate new invitation token
    const newInvitationToken = crypto.randomUUID() + "-" + Date.now().toString(36);

    await pb.collection(collectionName).update(id, {
      invitation_token: newInvitationToken,
      invitation_sent_at: new Date().toISOString(),
      status: "pending",
    });

    // Create notification for the user
    await pb.collection("notifications").create({
      user_id: user.id,
      title: `${type === "trustee" ? "Trustee" : "Nominee"} Invitation Resent`,
      message: `Invitation resent to ${record.name} (${record.email})`,
      type: "invitation_sent",
      data: {
        [`${type}_id`]: record.id,
        [`${type}_name`]: record.name,
        [`${type}_email`]: record.email,
        action: "resend",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: `${type === "trustee" ? "Trustee" : "Nominee"} invitation resent successfully`,
        invitation_sent_at: new Date().toISOString(),
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Resend invitation error:", error);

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
