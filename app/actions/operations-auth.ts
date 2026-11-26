"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function logoutOperations() {
  const cookieStore = await cookies();
  cookieStore.delete("ops_auth");
  cookieStore.delete("pb_auth");
  redirect("/admin/login");
}
