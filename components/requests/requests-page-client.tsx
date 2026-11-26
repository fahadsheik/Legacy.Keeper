"use client";
import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { RequestTabs } from "@/components/requests/request-tabs";
import { RequestsHeader } from "@/components/requests/requests-header";
import { getPocketBase } from "@/lib/pocketbase/client"
import { getUser } from "@/lib/pocketbase/auth";

export default function RequestsPageClient({ userData, requestsReceived, requestsSent }: any) {
  const [received, setReceived] = useState(requestsReceived || []);
  const [sent, setSent] = useState(requestsSent || []);
  const router = useRouter();

  // Fetch latest requests for the current user
  const fetchRequests = useCallback(async () => {
    const pb = getPocketBase();
    const user = getUser();
    if (!user) return;
    const userId = user.id;
    // Fetch received requests
    const receivedResult = await pb.collection("requests").getList(1, 200, {
      filter: `recipient_id = "${userId}"`,
      expand: "user_id",
    }).catch(() => ({ items: [] }));
    const receivedData = receivedResult.items.map((r: any) => ({ ...r, sender: r.expand?.user_id || null }));
    // Fetch sent requests
    const sentResult = await pb.collection("requests").getList(1, 200, {
      filter: `user_id = "${userId}"`,
      expand: "recipient_id",
    }).catch(() => ({ items: [] }));
    const sentData = sentResult.items.map((r: any) => ({ ...r, recipient: r.expand?.recipient_id || null }));
    setReceived(receivedData);
    setSent(sentData);
  }, []);

  // Optionally, keep initial SSR data in sync on mount
  useEffect(() => {
    setReceived(requestsReceived || []);
    setSent(requestsSent || []);
  }, [requestsReceived, requestsSent]);

  return (
    <div className="space-y-6">
      <RequestsHeader userData={userData} />
      <RequestTabs
        requestsReceived={received}
        requestsSent={sent}
        refreshRequests={fetchRequests}
      />
    </div>
  );
} 