"use server";

import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";

export type Notification = {
  id: string;
  title: string;
  message: string;
  type: "invitation_sent" | "invitation_received" | "system" | "alert" | "nominee_request" | "nominee_request_sent";
  createdAt: string;
  read: boolean;
  data?: {
    nomineeId?: string;
    inviterId?: string;
    inviterName?: string;
    invitationToken?: string;
    onboardingUrl?: string;
    status?: string;
    requestedSections?: string[];
    [key: string]: any;
  };
};

export async function getNotifications(): Promise<Notification[]> {
  try {
    const pb = await getAuthenticatedPocketBase();
    const user = await getUserFromCookie();
    if (!user?.id) return [];

    const records = await pb.collection("notifications").getFullList({
      filter: `user_id = "${user.id}"`,
      sort: "-created",
    });

    return records.map((r: any) => {
      let data: any = {}
      try {
        data = typeof r.data === "string" ? JSON.parse(r.data) : (r.data ?? {})
      } catch {}
      return {
        id: r.id,
        title: r.title,
        message: r.message,
        type: r.type,
        createdAt: r.created_at ?? r.created,
        read: r.is_read ?? false,
        data,
      }
    });
  } catch {
    return [];
  }
}

export async function getReceivedNomineeRequests() {
  try {
    const pb = await getAuthenticatedPocketBase();
    const user = await getUserFromCookie();
    if (!user?.id) return [];

    const email: string = (user as any).email ?? "";
    const records = await pb.collection("nominees").getFullList({
      filter: `email = "${email}"`,
    });
    return records;
  } catch {
    return [];
  }
}

export async function markAllNotificationsRead() {
  try {
    const pb = await getAuthenticatedPocketBase();
    const user = await getUserFromCookie();
    if (!user?.id) return;

    const unread = await pb.collection("notifications").getFullList({
      filter: `user_id = "${user.id}" && is_read = false`,
    });

    await Promise.all(
      unread.map((r: any) =>
        pb.collection("notifications").update(r.id, { is_read: true })
      )
    );
  } catch {
    // handle error
  }
}

export async function deleteNotification(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase();
    const user = await getUserFromCookie();
    if (!user?.id) return { success: false };

    await pb.collection("notifications").delete(id);
    return { success: true };
  } catch {
    return { success: false };
  }
}

export async function markNotificationAsRead(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase();
    await pb.collection("notifications").update(id, { is_read: true });
    return { success: true };
  } catch {
    return { success: false };
  }
}

export async function markAllNotificationsAsRead() {
  return markAllNotificationsRead();
}

export async function getUnreadNotificationCount(): Promise<number> {
  try {
    const pb = await getAuthenticatedPocketBase();
    const user = await getUserFromCookie();
    if (!user?.id) return 0;

    const records = await pb.collection("notifications").getFullList({
      filter: `user_id = "${user.id}" && is_read = false`,
    });
    return records.length;
  } catch {
    return 0;
  }
}
