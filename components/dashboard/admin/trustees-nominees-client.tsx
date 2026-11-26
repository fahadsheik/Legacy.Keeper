"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  UserCheck, Users, ShieldCheck, Mail, Megaphone, Eye,
  Download, ChevronUp, ChevronDown, Search, Link2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AdminUserActions } from "./admin-user-actions";

type Person = {
  id: string;
  name?: string;
  email?: string;
  created: string;
  relationship?: string;
  age?: number | string;
  verification_status?: string;
  kind: "trustee" | "nominee";
  primary_user_name?: string;
  conversion_potential?: string;
};

type SortKey = "age" | "verification" | "conversion";
type SortDir = "asc" | "desc";

const TABS = [
  { key: "all",      label: "All Users",          href: "/admin/dashboard/users" },
  { key: "trial",    label: "Trial Users",         href: "/admin/dashboard/users/trial" },
  { key: "paid",     label: "Paid Subscribers",    href: "/admin/dashboard/users/paid" },
  { key: "trustees", label: "Trustees & Nominees", href: "/admin/dashboard/users/trustees" },
];

const VERIFICATION_ORDER: Record<string, number> = { verified: 2, pending: 1, "not verified": 0 };
const CONV_ORDER: Record<string, number> = { high: 3, medium: 2, low: 1 };

function verificationBadge(status?: string) {
  const s = (status || "not verified").toLowerCase();
  const map: Record<string, string> = {
    verified:       "bg-green-100 text-green-700",
    pending:        "bg-yellow-100 text-yellow-700",
    "not verified": "bg-red-100 text-red-600",
  };
  const label = s === "not verified" ? "Not Verified" : s.charAt(0).toUpperCase() + s.slice(1);
  return <span className={`px-2 py-0.5 rounded text-xs font-medium ${map[s] || map["not verified"]}`}>{label}</span>;
}

function kindBadge(kind: "trustee" | "nominee") {
  return kind === "trustee"
    ? <span className="px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-700">Trustee</span>
    : <span className="px-2 py-0.5 rounded text-xs font-medium bg-teal-100 text-teal-700">Nominee</span>;
}

function convPotentialBadge(potential?: string) {
  const p = (potential || "low").toLowerCase();
  const map: Record<string, string> = { high: "bg-green-100 text-green-700", medium: "bg-yellow-100 text-yellow-700", low: "bg-gray-100 text-gray-500" };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${map[p] || map.low}`}>{p}</span>;
}

export function TrusteesNomineesClient({
  users,
  totalTrustees,
  totalNominees,
  verifiedCount,
}: {
  users: Person[];
  totalTrustees: number;
  totalNominees: number;
  verifiedCount: number;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("verification");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [relationshipFilter, setRelationshipFilter] = useState("all");
  const [ageFilter, setAgeFilter] = useState("all");
  const [kindFilter, setKindFilter] = useState("all");
  const [verificationFilter, setVerificationFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  };

  const filtered = useMemo(() => {
    let list = [...users];
    if (kindFilter !== "all") list = list.filter((u) => u.kind === kindFilter);
    if (relationshipFilter !== "all") list = list.filter((u) => (u.relationship || "").toLowerCase() === relationshipFilter);
    if (verificationFilter !== "all") list = list.filter((u) => (u.verification_status || "not verified").toLowerCase() === verificationFilter);
    if (ageFilter !== "all") {
      list = list.filter((u) => {
        const a = Number(u.age) || 0;
        if (ageFilter === "<25") return a < 25;
        if (ageFilter === "26-40") return a >= 26 && a <= 40;
        if (ageFilter === ">40") return a > 40;
        return true;
      });
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((u) =>
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.primary_user_name || "").toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      if (sortKey === "age") {
        const da = Number(a.age) || 0, db = Number(b.age) || 0;
        return sortDir === "asc" ? da - db : db - da;
      }
      if (sortKey === "conversion") {
        const ca = CONV_ORDER[(a.conversion_potential || "low").toLowerCase()] ?? 1;
        const cb = CONV_ORDER[(b.conversion_potential || "low").toLowerCase()] ?? 1;
        return sortDir === "asc" ? ca - cb : cb - ca;
      }
      const va = VERIFICATION_ORDER[(a.verification_status || "not verified").toLowerCase()] ?? 0;
      const vb = VERIFICATION_ORDER[(b.verification_status || "not verified").toLowerCase()] ?? 0;
      return sortDir === "asc" ? va - vb : vb - va;
    });
    return list;
  }, [users, kindFilter, relationshipFilter, verificationFilter, ageFilter, search, sortKey, sortDir]);

  const allSelected = filtered.length > 0 && filtered.every((u) => selected.has(u.id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map((u) => u.id)));
  const toggleOne = (id: string) => {
    const s = new Set(selected);
    s.has(id) ? s.delete(id) : s.add(id);
    setSelected(s);
  };

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col
      ? sortDir === "asc" ? <ChevronUp className="inline h-3 w-3 ml-1" /> : <ChevronDown className="inline h-3 w-3 ml-1" />
      : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
        <p className="text-sm text-gray-500 mt-1">Directory of all trustees and nominees with relationship mapping</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {TABS.map((tab) => (
          <Link key={tab.key} href={tab.href}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab.key === "trustees"
                ? "border-[#0a2642] text-[#0a2642]"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}>
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-indigo-100 rounded-full"><UserCheck className="h-5 w-5 text-indigo-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Total Trustees</p><p className="text-2xl font-bold text-gray-900">{totalTrustees.toLocaleString()}</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-teal-100 rounded-full"><Users className="h-5 w-5 text-teal-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Total Nominees</p><p className="text-2xl font-bold text-gray-900">{totalNominees.toLocaleString()}</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 bg-green-100 rounded-full"><ShieldCheck className="h-5 w-5 text-green-600" /></div>
          <div><p className="text-xs text-gray-500 font-medium">Verified</p><p className="text-2xl font-bold text-gray-900">{verifiedCount.toLocaleString()}</p></div>
        </CardContent></Card>
      </div>

      <Card>
        <CardContent className="p-0">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2 flex-1 max-w-sm">
              <Search className="h-4 w-4 text-gray-400 shrink-0" />
              <input type="text" placeholder="Search by name, email or primary user…" value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm border-0 outline-none bg-transparent text-gray-700 placeholder-gray-400" />
            </div>
            <div className="flex gap-2 flex-wrap">
              {selected.size > 0 && <span className="text-xs text-gray-500 self-center">{selected.size} selected</span>}
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><Mail className="h-3.5 w-3.5" /> Send Invitation</Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><Megaphone className="h-3.5 w-3.5" /> Marketing Campaign</Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><Eye className="h-3.5 w-3.5" /> View Relationships</Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs"><Download className="h-3.5 w-3.5" /> Export</Button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 px-5 py-3 border-b border-gray-100 bg-gray-50">
            {[
              { label: "Type", value: kindFilter, set: setKindFilter, options: [["all","All"],["trustee","Trustees"],["nominee","Nominees"]] },
              { label: "Relationship", value: relationshipFilter, set: setRelationshipFilter, options: [["all","All"],["spouse","Spouse"],["child","Child"],["parent","Parent"]] },
              { label: "Age Group", value: ageFilter, set: setAgeFilter, options: [["all","All Ages"],["<25","<25"],["26-40","26–40"],[">40",">40"]] },
              { label: "Verification", value: verificationFilter, set: setVerificationFilter, options: [["all","All"],["verified","Verified"],["pending","Pending"],["not verified","Not Verified"]] },
            ].map(({ label, value, set, options }) => (
              <div key={label} className="flex items-center gap-2">
                <span className="text-xs text-gray-500 font-medium whitespace-nowrap">{label}:</span>
                <Select value={value} onValueChange={set}>
                  <SelectTrigger className="h-8 text-xs w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>{options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-4 py-3"><input type="checkbox" checked={allSelected} onChange={toggleAll} className="rounded" /></th>
                  <th className="px-4 py-3 text-left font-medium">Person</th>
                  <th className="px-4 py-3 text-left font-medium">Type</th>
                  <th className="px-4 py-3 text-left font-medium">Relationship</th>
                  <th className="px-4 py-3 text-left font-medium">Primary User</th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("age")}>
                    Age <SortIcon col="age" />
                  </th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("verification")}>
                    Verification <SortIcon col="verification" />
                  </th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort("conversion")}>
                    Conv. Potential <SortIcon col="conversion" />
                  </th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={9} className="px-5 py-10 text-center text-gray-400 text-sm">No trustees or nominees found.</td></tr>
                ) : filtered.map((u) => (
                  <tr key={u.id} className={`hover:bg-gray-50 transition-colors ${selected.has(u.id) ? "bg-blue-50" : ""}`}>
                    <td className="px-4 py-3"><input type="checkbox" checked={selected.has(u.id)} onChange={() => toggleOne(u.id)} className="rounded" /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-[#0a2642] text-white flex items-center justify-center text-xs font-bold shrink-0">
                          {(u.name || u.email || "?")[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-xs">{u.name || "—"}</p>
                          <p className="text-gray-400 text-xs">{u.email || "—"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{kindBadge(u.kind)}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs capitalize">{u.relationship || "—"}</td>
                    <td className="px-4 py-3">
                      {u.primary_user_name
                        ? <span className="flex items-center gap-1 text-xs text-gray-600"><Link2 className="h-3 w-3 text-gray-400" />{u.primary_user_name}</span>
                        : <span className="text-gray-400 text-xs">—</span>}
                    </td>
                    <td className="px-4 py-3 text-gray-700 text-xs">{u.age ?? "—"}</td>
                    <td className="px-4 py-3">{verificationBadge(u.verification_status)}</td>
                    <td className="px-4 py-3">{convPotentialBadge(u.conversion_potential)}</td>
                    <td className="px-4 py-3">
                      <AdminUserActions user={u} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-400">
            Showing {filtered.length} of {users.length} trustees &amp; nominees
            {selected.size > 0 && <span className="ml-3 text-blue-600">{selected.size} selected</span>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
