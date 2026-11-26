"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronUp, ChevronDown, Eye, Mail, Phone, Ticket, CreditCard } from "lucide-react";
import type { UserRecord, UserSortKey } from "./user-lookup-client";

interface Props {
  users: UserRecord[];
  sortKey: UserSortKey; setSortKey: (v: UserSortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  onViewProfile: (u: UserRecord) => void;
}

const planConfig: Record<string, { badge: string; label: string }> = {
  trial:    { badge: "bg-amber-100 text-amber-700",  label: "Trial" },
  basic:    { badge: "bg-blue-100 text-blue-700",    label: "Basic" },
  paid:     { badge: "bg-green-100 text-green-700",  label: "Paid" },
  advanced: { badge: "bg-purple-100 text-purple-700",label: "Advanced" },
};

const statusConfig: Record<string, { badge: string }> = {
  active:    { badge: "bg-green-100 text-green-700" },
  inactive:  { badge: "bg-gray-100 text-gray-600" },
  suspended: { badge: "bg-red-100 text-red-700" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diff < 60) return `${diff}m ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
  return formatDate(iso);
}

export function UserLookupTable({ users, sortKey, setSortKey, sortDir, setSortDir, onViewProfile }: Props) {
  const SortBtn = ({ col, label }: { col: UserSortKey; label: string }) => (
    <button
      onClick={() => { if (sortKey === col) setSortDir(sortDir === "asc" ? "desc" : "asc"); else { setSortKey(col); setSortDir("desc"); } }}
      className="flex items-center gap-1 hover:text-gray-900 transition-colors"
    >
      {label}
      {sortKey === col
        ? sortDir === "desc" ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />
        : <ChevronDown className="h-3 w-3 opacity-30" />}
    </button>
  );

  if (users.length === 0) {
    return (
      <div className="bg-white border rounded-xl px-4 py-16 text-center text-gray-400">
        No users found. Try a different search or filter.
      </div>
    );
  }

  return (
    <div className="bg-white border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
              <th className="px-4 py-3 text-left font-semibold">User ID</th>
              <th className="px-4 py-3 text-left font-semibold">
                <SortBtn col="name" label="Name" />
              </th>
              <th className="px-4 py-3 text-left font-semibold">Email / Phone</th>
              <th className="px-4 py-3 text-left font-semibold">
                <SortBtn col="plan" label="Plan Type" />
              </th>
              <th className="px-4 py-3 text-left font-semibold">Status</th>
              <th className="px-4 py-3 text-left font-semibold">
                <SortBtn col="lastActive" label="Last Active" />
              </th>
              <th className="px-4 py-3 text-left font-semibold">Tickets</th>
              <th className="px-4 py-3 text-left font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {users.map(user => {
              const pCfg = planConfig[user.plan];
              const sCfg = statusConfig[user.status];
              const hasOpenTickets = user.openTickets > 0;

              return (
                <tr key={user.id}
                  className={`hover:bg-gray-50 transition-colors ${hasOpenTickets ? "bg-amber-50/30" : ""}`}>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs font-semibold text-[#0f4c75]">{user.id}</span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0">
                        {user.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                        <div className="flex flex-wrap gap-1 mt-0.5">
                          {user.tags.map(tag => (
                            <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1 text-xs text-gray-700">
                        <Mail className="h-3 w-3 text-muted-foreground" />
                        {user.email}
                      </div>
                      {user.phone && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          {user.phone}
                        </div>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <div className="space-y-1">
                      <Badge className={`text-xs border-0 ${pCfg.badge}`}>{pCfg.label}</Badge>
                      {user.plan === "trial" && user.trialExpiry && (
                        <p className="text-xs text-amber-600 font-medium">
                          Expires {formatDate(user.trialExpiry)}
                        </p>
                      )}
                      {(user.plan === "paid" || user.plan === "advanced" || user.plan === "basic") && user.renewalDate && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <CreditCard className="h-3 w-3" />
                          Renews {formatDate(user.renewalDate)}
                        </p>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <Badge className={`text-xs border-0 capitalize ${sCfg.badge}`}>{user.status}</Badge>
                  </td>

                  <td className="px-4 py-3">
                    <p className="text-xs font-medium text-gray-700">{timeAgo(user.lastActive)}</p>
                    <p className="text-xs text-muted-foreground">Joined {formatDate(user.created)}</p>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 text-xs">
                      <Ticket className={`h-3.5 w-3.5 ${hasOpenTickets ? "text-amber-500" : "text-muted-foreground"}`} />
                      <span className={hasOpenTickets ? "text-amber-600 font-semibold" : "text-muted-foreground"}>
                        {user.openTickets} open
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{user.resolvedTickets} resolved</p>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" className="h-7 text-xs bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-1"
                        onClick={() => onViewProfile(user)}>
                        <Eye className="h-3 w-3" /> Profile
                      </Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                        <Mail className="h-3 w-3" /> Email
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 border-t bg-gray-50 text-xs text-muted-foreground">
        Showing {users.length} user{users.length !== 1 ? "s" : ""}
      </div>
    </div>
  );
}
