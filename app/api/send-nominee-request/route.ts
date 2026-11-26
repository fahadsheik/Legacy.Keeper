import { NextRequest, NextResponse } from "next/server";
import { getPocketBase } from "@/lib/pocketbase/client";

// Mark this route as dynamic
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const { nomineeId } = await request.json();
    if (!nomineeId) {
      return NextResponse.json({ error: "Missing nomineeId" }, { status: 400 });
    }
    const pb = getPocketBase();

    // Update nominee status
    await pb.collection("nominees").update(nomineeId, { status: "pending" });

    // Get nominee details
    let nominee: Record<string, unknown>;
    try {
      nominee = await pb.collection("nominees").getOne(nomineeId);
    } catch {
      return NextResponse.json({ error: "Nominee not found" }, { status: 404 });
    }

    // Get the user ID for the nominee's email
    const nomineeUsers = await pb.collection("users").getFullList({
      filter: `email = "${nominee.email}"`,
    });

    if (nomineeUsers.length > 0) {
      // Create notification for the nominee
      await pb.collection("notifications").create({
        user_id: nomineeUsers[0].id,
        type: "nominee_request",
        title: "Nominee Request",
        message: "You have received a request to be a nominee. Please review and respond.",
        data: {
          nomineeId,
          nomineeEmail: nominee.email,
          requestedSections: [],
          status: "pending",
        },
        is_read: false,
      });

      // Also notify the trustee (user who sent the request)
      await pb.collection("notifications").create({
        user_id: nominee.user_id,
        type: "nominee_request_sent",
        title: "Nominee Request Sent",
        message: `A request has been sent to ${nominee.name} (${nominee.email}) to be a nominee.`,
        data: {
          nomineeId,
          nomineeEmail: nominee.email,
          nomineeName: nominee.name,
          status: "pending",
        },
        is_read: false,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in send-nominee-request:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
