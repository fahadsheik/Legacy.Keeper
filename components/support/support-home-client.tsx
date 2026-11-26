"use client";

import { TicketQueueStatus } from "./home/ticket-queue-status";
import { PersonalMetrics } from "./home/personal-metrics";
import { PriorityItems } from "./home/priority-items";
import { QuickTools } from "./home/quick-tools";
import { RecentInteractions } from "./home/recent-interactions";

interface Props { agentName: string; }

export function SupportHomeClient({ agentName }: Props) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{greeting}, {agentName.split(" ")[0]} 👋</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      {/* Row 1 — Ticket queue + personal metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TicketQueueStatus />
        <PersonalMetrics />
      </div>

      {/* Row 2 — Priority items full width */}
      <PriorityItems />

      {/* Row 3 — Quick tools + recent interactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <QuickTools />
        <RecentInteractions />
      </div>
    </div>
  );
}
