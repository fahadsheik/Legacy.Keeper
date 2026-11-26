import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { TrusteesNomineesClient } from "@/components/dashboard/admin/trustees-nominees-client";

export const dynamic = "force-dynamic";

export default async function TrusteesNomineesPage() {
  const user = await getUserFromCookie();
  if (!user) redirect("/admin/login");

  const pb = await getAuthenticatedPocketBase();

  let adminRole: any = null;
  try {
    const roles = await pb.collection("admin_user_roles").getList(1, 1, {
      filter: `user_id = "${user.id}" && status = "active"`,
    });
    adminRole = roles.items[0] || null;
  } catch {}

  if (!adminRole) redirect("/admin/login");

  let trustees: any[] = [];
  let nominees: any[] = [];

  try {
    const tResult = await pb.collection("trustees").getList(1, 200, {
      sort: "-created",
      fields: "id,name,email,created,relationship,age,verification_status,role",
    });
    trustees = tResult.items.map((t) => ({ ...t, kind: "trustee" }));
  } catch {}

  try {
    const nResult = await pb.collection("nominees").getList(1, 200, {
      sort: "-created",
      fields: "id,name,email,created,relationship,age,verification_status,role",
    });
    nominees = nResult.items.map((n) => ({ ...n, kind: "nominee" }));
  } catch {}

  const all = [...trustees, ...nominees];
  const totalTrustees = trustees.length;
  const totalNominees = nominees.length;
  const verified = all.filter(
    (u) => (u.verification_status || "").toLowerCase() === "verified"
  ).length;

  return (
    <TrusteesNomineesClient
      users={all}
      totalTrustees={totalTrustees}
      totalNominees={totalNominees}
      verifiedCount={verified}
    />
  );
}
