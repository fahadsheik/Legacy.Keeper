import { getPocketBase, getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { InvitationStatusClient } from "@/components/dashboard/invitation-status/invitation-status-client";

export const dynamic = 'force-dynamic';

export default async function InvitationStatusPage() {
  const user = await getUserFromCookie();

  if (!user) {
    redirect("/");
  }

  const pb = await getAuthenticatedPocketBase();

  let trustees: any[] = [];
  let nominees: any[] = [];
  let emailLogs: any[] = [];

  try {
    const result = await pb.collection("trustees").getList(1, 200, {
      filter: `user_id = "${user.id}"`,
      sort: "-created_at",
    });
    trustees = result.items;
  } catch {}

  try {
    const result = await pb.collection("nominees").getList(1, 200, {
      filter: `user_id = "${user.id}"`,
      sort: "-created_at",
    });
    nominees = result.items;
  } catch {}

  const allEmails = [
    ...trustees.map(t => t.email),
    ...nominees.map(n => n.email),
  ];

  if (allEmails.length > 0) {
    try {
      const emailFilter = allEmails.map(e => `recipient = "${e}"`).join(" || ");
      const result = await pb.collection("email_logs").getList(1, 50, {
        filter: `(${emailFilter}) && (type = "trustee_invitation" || type = "nominee_invitation")`,
        sort: "-sent_at",
      });
      emailLogs = result.items;
    } catch {}
  }

  return (
    <InvitationStatusClient
      trustees={trustees}
      nominees={nominees}
      emailLogs={emailLogs}
    />
  );
}