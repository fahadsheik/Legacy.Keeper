import { getPocketBase, getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { SettingsClient } from "@/components/dashboard/settings/settings-client";

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const user = await getUserFromCookie();

  if (!user) {
    redirect("/");
  }

  const pb = await getAuthenticatedPocketBase();

  // Fetch user data
  let userData: any = null;
  try {
    userData = await pb.collection("users").getOne(user.id);
  } catch {}

  return <SettingsClient userData={userData} />;
}