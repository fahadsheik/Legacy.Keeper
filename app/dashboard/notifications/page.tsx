import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { getNotifications } from "@/app/actions/notifications";
import { NotificationsClient } from "@/components/dashboard/notifications/notifications-client";

export const dynamic = 'force-dynamic';

export default async function NotificationsPage() {
  const user = await getUserFromCookie();
  if (!user) redirect("/");

  const notifications = await getNotifications();

  return <NotificationsClient notifications={notifications} />;
}
