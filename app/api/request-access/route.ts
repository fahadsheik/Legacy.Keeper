import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Support two call shapes:
    // 1. { token, section, message }           — from nominee-view page (single section)
    // 2. { nomineeEmail, requestedSections, message } — from permission-required-client (multi-section)
    const { token, section, nomineeEmail, requestedSections, message } = body;

    const pb = await getAuthenticatedPocketBase();

    let nominee: any = null;

    if (token) {
      // Look up by invitation token
      const results = await pb.collection("nominees").getFullList({
        filter: `invitation_token = "${token}" && status = "accepted"`,
      });
      if (results.length) nominee = results[0];
    } else if (nomineeEmail) {
      // Look up by email
      const results = await pb.collection("nominees").getFullList({
        filter: `email = "${nomineeEmail}" && status = "accepted"`,
      });
      if (results.length) nominee = results[0];
    }

    if (!nominee) {
      return NextResponse.json({ error: "Nominee not found or invalid token" }, { status: 404 });
    }

    // Normalise sections to an array
    const sections: string[] = Array.isArray(requestedSections)
      ? requestedSections
      : section
      ? [section]
      : [];

    if (sections.length === 0) {
      return NextResponse.json({ error: "No sections specified" }, { status: 400 });
    }

    const ownerId = nominee.user_id;

    // Request MUST go to trustee only — never fall back to owner
    // Find the accepted trustee record for this owner
    const trustees = await pb.collection("trustees").getFullList({
      filter: `user_id = "${ownerId}" && status = "accepted"`,
    });

    if (trustees.length === 0) {
      return NextResponse.json(
        { error: "No trustee found for this account. Please contact the account owner." },
        { status: 404 }
      );
    }

    const trusteeRecord = trustees[0];

    // Try to find the trustee's user account — they may not have registered yet
    let trusteeUserId: string | null = null;
    try {
      const trusteeUsers = await pb.collection("users").getFullList({
        filter: `email = "${trusteeRecord.email}"`,
      });
      if (trusteeUsers.length > 0) trusteeUserId = trusteeUsers[0].id;
    } catch {}

    const sectionLabel = sections.length === 1 ? `"${sections[0]}"` : `${sections.length} sections`;

    // Store notification — use trustee's user ID if they have an account,
    // otherwise store against the owner's ID with trusteeEmail in data so
    // the trustee hub can still find it by querying via trustee record
    const notifUserId = trusteeUserId ?? ownerId;

    await pb.collection("notifications").create({
      user_id: notifUserId,
      title: "Access Request from Nominee",
      message: `${nominee.name} is requesting access to ${sectionLabel}.${message ? ` Message: ${message}` : ""}`,
      type: "nominee_request",
      is_read: false,
      data: JSON.stringify({
        nomineeId: nominee.id,
        nomineeName: nominee.name,
        nomineeEmail: nominee.email,
        nomineeToken: nominee.invitation_token ?? token ?? "",
        requestedSections: sections,
        ownerId,
        trusteeId: trusteeRecord.id,
        trusteeEmail: trusteeRecord.email,
        storedForOwner: !trusteeUserId, // flag so hub knows to look under owner ID
      }),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[request-access] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
