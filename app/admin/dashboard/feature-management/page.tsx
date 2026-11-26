import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { FeatureManagementClient } from "@/components/dashboard/admin/feature-management-client";

export const dynamic = "force-dynamic";

export default async function FeatureManagementPage() {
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

  let features: any[] = [];
  let featuresEnabled = 0;
  let featuresInBeta = 0;
  let lastUpdate = "";

  try {
    const result = await pb.collection("feature_flags").getList(1, 200, {
      sort: "-updated",
      fields: "id,name,description,status,usage_rate,category,ab_test_group,created,updated",
    });
    features = result.items;
    
    featuresEnabled = features.filter((f) => f.status === "enabled").length;
    featuresInBeta = features.filter((f) => f.status === "beta").length;

    if (features.length > 0) {
      lastUpdate = new Date(features[0].updated).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  } catch (error) {
    console.error("Error fetching features:", error);
  }

  return (
    <FeatureManagementClient
      features={features}
      featuresEnabled={featuresEnabled}
      featuresInBeta={featuresInBeta}
      lastUpdate={lastUpdate}
    />
  );
}
