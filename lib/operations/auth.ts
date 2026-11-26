import { cookies } from "next/headers";

export interface OpsUser {
  id: string;
  email: string;
  name?: string;
  [key: string]: unknown;
}

/**
 * Get the authenticated operations user from the ops_auth cookie.
 * Returns null if not authenticated.
 */
export async function getOpsUserFromCookie(): Promise<OpsUser | null> {
  try {
    const cookieStore = await cookies();
    const cookieValue = cookieStore.get("ops_auth")?.value;
    if (!cookieValue) return null;
    const parsed = JSON.parse(cookieValue);
    if (parsed?.record?.id) return parsed.record as OpsUser;
  } catch {
    return null;
  }
  return null;
}
