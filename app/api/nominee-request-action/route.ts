import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { notificationId, action } = body;

    if (!notificationId || !["accept", "reject"].includes(action)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const pb = await getAuthenticatedPocketBase();

    let notif: Record<string, unknown>;
    try {
      notif = await pb.collection("notifications").getOne(notificationId);
    } catch {
      return NextResponse.json({ error: "Notification not found" }, { status: 404 });
    }

    let data: any = {}
    try {
      data = typeof notif.data === "string" ? JSON.parse(notif.data as string) : (notif.data ?? {})
    } catch {}

    const { nomineeId, requestedSections, nomineeToken } = data

    if (!nomineeId) {
      return NextResponse.json({ error: "Invalid notification data" }, { status: 400 });
    }

    let nominee: Record<string, unknown>;
    try {
      nominee = await pb.collection("nominees").getOne(nomineeId);
    } catch {
      return NextResponse.json({ error: "Nominee not found" }, { status: 404 });
    }

    if (action === "accept") {
      // Merge requested sections into nominee's access_categories
      const current: string[] = Array.isArray(nominee.access_categories)
        ? nominee.access_categories as string[]
        : []
      const sections: string[] = Array.isArray(requestedSections) ? requestedSections : []
      const merged = Array.from(new Set([...current, ...sections]))
      await pb.collection("nominees").update(nomineeId, { access_categories: merged })

      // Notify the nominee that access was granted
      // Find the nominee's user account by their invitation token or email
      try {
        const nomineeEmail = (nominee.email as string) ?? data.nomineeEmail
        if (nomineeEmail) {
          const nomineeUsers = await pb.collection("users").getFullList({
            filter: `email = "${nomineeEmail}"`,
          })
          if (nomineeUsers.length > 0) {
            const sectionLabel = sections.length === 1 ? `"${sections[0]}"` : `${sections.length} sections`
            await pb.collection("notifications").create({
              user_id: nomineeUsers[0].id,
              title: "Access Granted",
              message: `Your trustee has approved your request. You now have access to ${sectionLabel}.`,
              type: "access_granted",
              is_read: false,
              data: JSON.stringify({ grantedSections: sections, nomineeId }),
            })
          }
        }
      } catch {
        // Non-fatal
      }
    }

    // Mark notification as read/handled
    await pb.collection("notifications").update(notificationId, { is_read: true });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[nominee-request-action] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
