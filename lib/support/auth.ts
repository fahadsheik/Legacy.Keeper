import { cookies } from "next/headers";

export interface SupportUser {
  id: string;
  email: string;
  name?: string;
  [key: string]: unknown;
}

export async function getSupportUserFromCookie(): Promise<SupportUser | null> {
  try {
    const cookieStore = await cookies();
    const val = cookieStore.get("support_auth")?.value;
    if (!val) return null;
    const parsed = JSON.parse(val);
    if (parsed?.record?.id) return parsed.record as SupportUser;
  } catch {
    return null;
  }
  return null;
}
