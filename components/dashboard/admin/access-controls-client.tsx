"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Shield, Plus, Edit, Eye, UserX, ChevronUp, ChevronDown,
  Search, Filter, Users, Calendar, Activity,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AddRoleModal } from "./add-role-modal";
import { EditPermissionsModal } from "./edit-permissions-modal";
import { ViewAuditLogsModal } from "./view-audit-logs-modal";
import { DeactivateUserModal } from "./deactivate-user-modal";

type Role = {
  id: string;
  name: string;
  description?: string;
  permissions?: any;
  status?: string;
  created: string;
  updated: string;
};

type SortKey = "name" | "updated" | "permission_level";
type SortDir = "asc" | "desc";

function statusBadge(status?: string) {
  const s = (status || "active").toLowerCase();
  return s === "disabled" || s === "inactive"
    ? <span className="px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-600">Disabled</span>
    : <span className="px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">Active</span>;
}

function getPermissionLevel(permissions: any): string {
  if (!permissions) return "Read";
  if (typeof permissions === "string") {
    try {
      permissions = JSON.parse(permissions);
    } catch {
      return "Read";
    }
  }
  if (permissions.all === true || permissions["*"] === true) return "Full Access";
  const keys = Object.keys(permissions);
  if (keys.some(k => permissions[k] === "write" || permissions[k]?.write)) return "Write";
  return "Read";
}

function permissionBadge(level: string) {
  const map: Record<string, string> = {
    "Full Access": "bg-purple-100 text-purple-700",
    "Write": "bg-blue-100 text-blue-700",
    "Read": "bg-gray-100 text-gray-600",
  };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium ${map[level] || map.Read}`}>{level}</span>;
}

export function AccessControlsClient({
  roles,
  totalRoles,
  activeUsers,
  lastChange,
}: {
  roles: Role[];
  totalRoles: number;
  activeUsers: number;
  lastChange: string;
}) {
  const router = useRouter();
  const [sortKey, setSortKey] = useState<SortKey>("updated");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [roleTypeFilter, setRoleTypeFilter] = useState("all");
  const [permissionFilter, setPermissionFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editRole, setEditRole] = useState<Role | null>(null);
  const [auditRole, setAuditRole] = useState<Role | null>(null);
  const [deactivateRole, setDeactivateRole] = useState<Role | null>(null);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const filtered = useMemo(() => {
    let list = [...roles];
    
    if (roleTypeFilter !== "all") {
      list = list.filter((r) => {
        const name = r.name.toLowerCase();
        if (roleTypeFilter === "super_admin") return name.includes("super") || name.includes("admin");
        if (roleTypeFilter === "operations") return name.includes("operations");
        if (roleTypeFilter === "support") return name.includes("support");
        if (roleTypeFilter === "affiliate") return name.includes("affiliate");
        return true;
      });
    }

    if (permissionFilter !== "all") {
      list = list.filter((r) => {
        const level = getPermissionLevel(r.permissions);
        return level.toLowerCase().replace(" ", "_") === permissionFilter;
      });
    }

    if (statusFilter !== "all") {
      list = list.filter((r) => (r.status || "active").toLowerCase() === statusFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((r) => 
        r.name.toLowerCase().includes(q) || 
        (r.description || "").toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      let av = "", bv = "";
      if (sortKey === "name") {
        av = a.name;
        bv = b.name;
      } else if (sortKey === "updated") {
        av = a.updated;
        bv = b.updated;
      } else {
        av = getPermissionLevel(a.permissions);
        bv = getPermissionLevel(b.permissions);
      }
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });

    return list;
  }, [roles, roleTypeFilter, permissionFilter, statusFilter, search, sortKey, sortDir]);

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col
      ? sortDir === "asc" ? <ChevronUp className="inline h-3 w-3 ml-1" /> : <ChevronDown className="inline h-3 w-3 ml-1" />
      : null;

  const handleSuccess = () => {
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Access Controls</h1>
        <p className="text-sm text-gray-500 mt-1">Manage roles, permissions, and user access</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <Link href="/admin/dashboard/access-controls" className="px-4 py-2 text-sm font-medium border-b-2 border-[#0a2642] text-[#0a2642]">
          Access Controls
        </Link>
        <Link href="/admin/dashboard/feature-management" className="px-4 py-2 text-sm font-medium border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300">
          Feature Management
        </Link>
        <button className="px-4 py-2 text-sm font-medium border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300">
          Maintenance
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-full">
              <Shield className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Total Roles</p>
              <p className="text-2xl font-bold text-gray-900">{totalRoles}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-full">
              <Users className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Active Users</p>
              <p className="text-2xl font-bold text-gray-900">{activeUsers}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-full">
              <Calendar className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Last Change</p>
              <p className="text-2xl font-bold text-gray-900">{lastChange || "N/A"}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2 flex-1 max-w-sm">
              <Search className="h-4 w-4 text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Search roles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm border-0 outline-none bg-transparent text-gray-700 placeholder-gray-400"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                size="sm"
                onClick={() => setAddModalOpen(true)}
                className="gap-1.5 text-xs bg-[#0a2642] hover:bg-[#0a2642]/90"
              >
                <Plus className="h-3.5 w-3.5" /> Add New Role
              </Button>
            </div>
          </div>

          {/* Sorting Options */}
          <div className="px-5 py-3 border-b border-gray-100 bg-gray-50">
            <p className="text-xs font-semibold text-gray-700 mb-2">Sorting Options:</p>
            <div className="flex flex-wrap gap-2 text-xs text-gray-600">
              <button
                onClick={() => toggleSort("name")}
                className="hover:text-gray-900 flex items-center gap-1"
              >
                1. Role Name (A-Z/Z-A) {sortKey === "name" && <SortIcon col="name" />}
              </button>
              <span className="text-gray-300">|</span>
              <button
                onClick={() => toggleSort("updated")}
                className="hover:text-gray-900 flex items-center gap-1"
              >
                2. Last Updated (Recent-Old) {sortKey === "updated" && <SortIcon col="updated" />}
              </button>
              <span className="text-gray-300">|</span>
              <button
                onClick={() => toggleSort("permission_level")}
                className="hover:text-gray-900 flex items-center gap-1"
              >
                3. Permission Level (Admin &gt; Operations &gt; Support) {sortKey === "permission_level" && <SortIcon col="permission_level" />}
              </button>
            </div>
          </div>

          {/* Filtering Options */}
          <div className="flex flex-wrap gap-3 px-5 py-3 border-b border-gray-100 bg-gray-50">
            <p className="text-xs font-semibold text-gray-700 w-full mb-1">Filtering Options:</p>
            {[
              {
                label: "1. Role Type",
                value: roleTypeFilter,
                set: setRoleTypeFilter,
                options: [
                  ["all", "All Types"],
                  ["super_admin", "Super Admin"],
                  ["operations", "Operations"],
                  ["support", "Support"],
                  ["affiliate", "Affiliate"],
                ],
              },
              {
                label: "2. Permission Level",
                value: permissionFilter,
                set: setPermissionFilter,
                options: [
                  ["all", "All Levels"],
                  ["read", "Read"],
                  ["write", "Write"],
                  ["full_access", "Full Access"],
                ],
              },
              {
                label: "3. Status",
                value: statusFilter,
                set: setStatusFilter,
                options: [
                  ["all", "All Status"],
                  ["active", "Active"],
                  ["disabled", "Disabled"],
                ],
              },
            ].map(({ label, value, set, options }) => (
              <div key={label} className="flex items-center gap-2">
                <span className="text-xs text-gray-500 font-medium whitespace-nowrap">{label}:</span>
                <Select value={value} onValueChange={set}>
                  <SelectTrigger className="h-8 text-xs w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {options.map(([v, l]) => (
                      <SelectItem key={v} value={v}>
                        {l}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-4 py-3 text-left font-medium">Role Name</th>
                  <th className="px-4 py-3 text-left font-medium">Description</th>
                  <th className="px-4 py-3 text-left font-medium">Assigned Users</th>
                  <th className="px-4 py-3 text-left font-medium">Last Updated</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-gray-400 text-sm">
                      No roles found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((role) => {
                    const permLevel = getPermissionLevel(role.permissions);
                    return (
                      <tr key={role.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Shield className="h-4 w-4 text-gray-400" />
                            <span className="font-medium text-gray-900 text-xs capitalize">
                              {role.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-600 text-xs">
                          {role.description || "—"}
                        </td>
                        <td className="px-4 py-3 text-gray-600 text-xs">
                          {/* This would need to be calculated from user_roles */}
                          —
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs">
                          {new Date(role.updated).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </td>
                        <td className="px-4 py-3">{statusBadge(role.status)}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => setEditRole(role)}
                              className="p-1.5 rounded hover:bg-gray-100 text-gray-600 hover:text-gray-900"
                              title="Edit Permissions"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => setAuditRole(role)}
                              className="p-1.5 rounded hover:bg-gray-100 text-gray-600 hover:text-gray-900"
                              title="View Audit Logs"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => setDeactivateRole(role)}
                              className="p-1.5 rounded hover:bg-red-50 text-gray-600 hover:text-red-600"
                              title="Deactivate User"
                            >
                              <UserX className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-400">
            Showing {filtered.length} of {totalRoles} roles
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      <AddRoleModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSuccess={handleSuccess}
      />
      <EditPermissionsModal
        role={editRole}
        open={!!editRole}
        onClose={() => setEditRole(null)}
        onSuccess={handleSuccess}
      />
      <ViewAuditLogsModal
        role={auditRole}
        open={!!auditRole}
        onClose={() => setAuditRole(null)}
      />
      <DeactivateUserModal
        role={deactivateRole}
        open={!!deactivateRole}
        onClose={() => setDeactivateRole(null)}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
