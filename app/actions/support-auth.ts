"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function logoutSupport() {
  const cookieStore = await cookies();
  cookieStore.delete("support_auth");
  cookieStore.delete("pb_auth");
  redirect("/admin/login");
}
