"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { UserLookupStats } from "./user-lookup-stats";
import { UserLookupFilters } from "./user-lookup-filters";
import { UserLookupTable } from "./user-lookup-table";
import { UserProfileModal } from "./user-profile-modal";

export type PlanType = "trial" | "paid" | "basic" | "advanced";
export type UserStatus = "active" | "inactive" | "suspended";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  plan: PlanType;
  status: UserStatus;
  created: string;
  lastActive: string;
  trialExpiry?: string;
  renewalDate?: string;
  openTickets: number;
  resolvedTickets: number;
  totalSpent: number;
  nominees: number;
  trustees: number;
  documents: number;
  loginCount: number;
  tags: string[];
}

const USERS: UserRecord[] = [
  {
    id: "U001", name: "Priya Sharma",   email: "priya@example.com",   phone: "+91 98765 43210",
    plan: "paid",     status: "active",   created: "2024-06-15T10:00:00Z", lastActive: "2025-04-28T14:30:00Z",
    renewalDate: "2026-06-15T10:00:00Z", openTickets: 1, resolvedTickets: 3, totalSpent: 1000,
    nominees: 2, trustees: 1, documents: 12, loginCount: 45, tags: ["premium", "active-user"],
  },
  {
    id: "U002", name: "Rahul Verma",    email: "rahul@example.com",   phone: "+91 87654 32109",
    plan: "basic",    status: "active",   created: "2024-11-20T08:00:00Z", lastActive: "2025-04-27T09:15:00Z",
    renewalDate: "2025-11-20T08:00:00Z", openTickets: 0, resolvedTickets: 1, totalSpent: 500,
    nominees: 1, trustees: 0, documents: 5, loginCount: 18, tags: [],
  },
  {
    id: "U003", name: "Ananya Patel",   email: "ananya@example.com",
    plan: "trial",    status: "active",   created: "2025-04-15T12:00:00Z", lastActive: "2025-04-25T16:00:00Z",
    trialExpiry: "2025-04-29T12:00:00Z", openTickets: 2, resolvedTickets: 0, totalSpent: 0,
    nominees: 0, trustees: 0, documents: 2, loginCount: 8, tags: ["trial-expiring"],
  },
  {
    id: "U004", name: "Vikram Singh",   email: "vikram@example.com",  phone: "+91 76543 21098",
    plan: "paid",     status: "active",   created: "2023-12-10T14:00:00Z", lastActive: "2025-04-28T11:00:00Z",
    renewalDate: "2025-12-10T14:00:00Z", openTickets: 0, resolvedTickets: 8, totalSpent: 2000,
    nominees: 3, trustees: 2, documents: 28, loginCount: 120, tags: ["power-user", "vip"],
  },
  {
    id: "U005", name: "Meera Nair",     email: "meera@example.com",
    plan: "trial",    status: "inactive", created: "2025-03-01T09:00:00Z", lastActive: "2025-03-22T10:00:00Z",
    trialExpiry: "2025-03-15T09:00:00Z", openTickets: 0, resolvedTickets: 1, totalSpent: 0,
    nominees: 0, trustees: 0, documents: 1, loginCount: 3, tags: ["trial-expired", "inactive"],
  },
  {
    id: "U006", name: "Aditya Joshi",   email: "aditya@example.com",  phone: "+91 65432 10987",
    plan: "paid",     status: "active",   created: "2024-08-05T11:00:00Z", lastActive: "2025-04-27T18:00:00Z",
    renewalDate: "2025-08-05T11:00:00Z", openTickets: 1, resolvedTickets: 5, totalSpent: 1000,
    nominees: 2, trustees: 1, documents: 15, loginCount: 62, tags: ["active-user"],
  },
  {
    id: "U007", name: "Kavya Iyer",     email: "kavya@example.com",
    plan: "advanced", status: "active",   created: "2023-05-20T07:00:00Z", lastActive: "2025-04-28T20:00:00Z",
    renewalDate: "2025-05-20T07:00:00Z", openTickets: 0, resolvedTickets: 12, totalSpent: 3000,
    nominees: 4, trustees: 2, documents: 35, loginCount: 180, tags: ["vip", "power-user", "early-adopter"],
  },
  {
    id: "U008", name: "Rohan Das",      email: "rohan@example.com",   phone: "+91 54321 09876",
    plan: "paid",     status: "active",   created: "2024-10-12T13:00:00Z", lastActive: "2025-04-26T12:00:00Z",
    renewalDate: "2025-10-12T13:00:00Z", openTickets: 1, resolvedTickets: 2, totalSpent: 1000,
    nominees: 1, trustees: 1, documents: 8, loginCount: 28, tags: [],
  },
];

export type UserSortKey = "name" | "lastActive" | "plan";

interface Props {}

export function UserLookupClient({}: Props) {
  const [users, setUsers] = useState<UserRecord[]>(USERS);
  const [sortKey, setSortKey] = useState<UserSortKey>("lastActive");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterPlan, setFilterPlan] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);

  const filtered = useMemo(() => {
    let list = [...users];
    if (filterPlan !== "all") list = list.filter(u => u.plan === filterPlan);
    if (filterStatus !== "all") list = list.filter(u => u.status === filterStatus);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(u =>
        u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q) || (u.phone && u.phone.includes(q))
      );
    }
    list.sort((a, b) => {
      let av: string | number, bv: string | number;
      if (sortKey === "name") { av = a.name; bv = b.name; }
      else if (sortKey === "lastActive") { av = new Date(a.lastActive).getTime(); bv = new Date(b.lastActive).getTime(); }
      else { av = a.plan; bv = b.plan; }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [users, filterPlan, filterStatus, search, sortKey, sortDir]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">User Lookup</h1>
        <p className="text-sm text-gray-500 mt-0.5">Search and view user account details</p>
      </div>

      {/* Tab nav */}
      <div className="flex gap-1 border-b border-gray-200">
        {[
          { label: "User Lookup",    href: "/support/users/lookup",  active: true },
          { label: "Quick Actions",  href: "/support/users/actions", active: false },
          { label: "Help Resources", href: "/support/users/help",    active: false },
        ].map(tab => (
          <Link key={tab.href} href={tab.href}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab.active
                ? "border-[#0f4c75] text-[#0f4c75]"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}>
            {tab.label}
          </Link>
        ))}
      </div>

      <UserLookupStats users={users} />

      <UserLookupFilters
        search={search} setSearch={setSearch}
        filterPlan={filterPlan} setFilterPlan={setFilterPlan}
        filterStatus={filterStatus} setFilterStatus={setFilterStatus}
        sortKey={sortKey} setSortKey={setSortKey}
        sortDir={sortDir} setSortDir={setSortDir}
        resultCount={filtered.length} totalCount={users.length}
      />

      <UserLookupTable
        users={filtered}
        sortKey={sortKey} setSortKey={setSortKey}
        sortDir={sortDir} setSortDir={setSortDir}
        onViewProfile={setSelectedUser}
      />

      {selectedUser && (
        <UserProfileModal user={selectedUser} onClose={() => setSelectedUser(null)} />
      )}
    </div>
  );
}
