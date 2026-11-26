import { useEffect, useState } from "react";
import { getPocketBase } from "@/lib/pocketbase/client";
import { getUser } from "@/lib/pocketbase/auth";

export function useUserProfile() {
  const [profile, setProfile] = useState<{
    name?: string;
    email?: string;
    phone?: string;
    subscription_status?: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const user = getUser();
      if (!user) {
        setError("Not authenticated");
        setLoading(false);
        return;
      }
      try {
        const pb = getPocketBase();
        const data = await pb.collection("users").getOne(user.id, {
          fields: "name,email,phone,subscription_status",
        });
        setProfile(data as any);
      } catch (e: any) {
        setError(e.message);
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  return { profile, loading, error };
}
