"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  FileText, Download, Eye, Search, Calendar, Filter,
  ChevronUp, ChevronDown, Shield, Clock, User, Database,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ViewAccessLogModal } from "./view-access-log-modal";

type AccessLog = {
  id: string;
  log_id: string;
  requester_name: string;
  requester_email: string;
  user_name: string;
  user_email: string;
  data_accessed: string;
  data_category: string;
  access_type: string;
  verification_method: string;
  approved_by: string;
  approved_by_email: string;
  access_date: string;
  access_duration: number;
  session_duration?: number;
  ip_address?: string;
  actions_performed?: string[];
};

type SortKey = "access_date" | "data_accessed" | "session_duration";
type SortDir = "asc" | "desc";

export function AccessLogsClient() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("access_date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [filterAdmin, setFilterAdmin] = useState<string>("all");
  const [filterAccessType, setFilterAccessType] = useState<string>("all");
  const [filterDataCategory, setFilterDataCategory] = useState<string>("all");
  const [dateRange, setDateRange] = useState<string>("all");

  const [selectedLog, setSelectedLog] = useState<AccessLog | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // Mock data
  const logs: AccessLog[] = [
    {
      id: "1",
      log_id: "AL001",
      requester_name: "Priya Mehta",
      requester_email: "priya.m@email.com",
      user_name: "Anil Mehta",
      user_email: "anil.m@email.com",
      data_accessed: "Insurance Documents",
      data_category: "Financial",
      access_type: "Emergency",
      verification_method: "Death Certificate + ID",
      approved_by: "S. Kumar",
      approved_by_email: "s.kumar@admin.com",
      access_date: "2025-04-28T10:15:00Z",
      access_duration: 24,
      session_duration: 45,
      ip_address: "192.168.1.100",
      actions_performed: ["Viewed documents", "Downloaded 3 files"],
    },
    {
      id: "2",
      log_id: "AL002",
      requester_name: "Rahul Verma",
      requester_email: "rahul.v@email.com",
      user_name: "Sunil Verma",
      user_email: "sunil.v@email.com",
      data_accessed: "Health Records",
      data_category: "Health",
      access_type: "Emergency",
      verification_method: "Medical Authorization + ID",
      approved_by: "P. Singh",
      approved_by_email: "p.singh@admin.com",
      access_date: "2025-04-27T15:45:00Z",
      access_duration: 48,
      session_duration: 32,
      ip_address: "192.168.1.101",
      actions_performed: ["Viewed records", "Downloaded 1 file"],
    },
    {
      id: "3",
      log_id: "AL003",
      requester_name: "Sarah Johnson",
      requester_email: "sarah.j@email.com",
      user_name: "Robert Johnson",
      user_email: "robert.j@email.com",
      data_accessed: "Legal Documents, Will",
      data_category: "Legal",
      access_type: "Emergency",
      verification_method: "Death Certificate + Legal Authorization",
      approved_by: "S. Kumar",
      approved_by_email: "s.kumar@admin.com",
      access_date: "2025-04-26T09:30:00Z",
      access_duration: 72,
      session_duration: 67,
      ip_address: "192.168.1.102",
      actions_performed: ["Viewed documents", "Downloaded 5 files", "Shared with attorney"],
    },
  ];

  const filtered = useMemo(() => {
    let result = logs.filter(log =>
      log.requester_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.log_id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filterAdmin !== "all") {
      result = result.filter(log => log.approved_by === filterAdmin);
    }
    if (filterAccessType !== "all") {
      result = result.filter(log => log.access_type.toLowerCase() === filterAccessType);
    }
    if (filterDataCategory !== "all") {
      result = result.filter(log => log.data_category.toLowerCase() === filterDataCategory);
    }

    if (dateRange !== "all") {
      const now = new Date();
      const filterDate = new Date();
      
      if (dateRange === "today") {
        filterDate.setHours(0, 0, 0, 0);
      } else if (dateRange === "week") {
        filterDate.setDate(now.getDate() - 7);
      } else if (dateRange === "month") {
        filterDate.setMonth(now.getMonth() - 1);
      }

      result = result.filter(log => new Date(log.access_date) >= filterDate);
    }

    result.sort((a, b) => {
      let aVal: any = a[sortKey];
      let bVal: any = b[sortKey];

      if (sortKey === "access_date") {
        aVal = new Date(a.access_date).getTime();
        bVal = new Date(b.access_date).getTime();
      } else if (sortKey === "data_accessed") {
        aVal = a.data_accessed;
        bVal = b.data_accessed;
      } else if (sortKey === "session_duration") {
        aVal = a.session_duration || 0;
        bVal = b.session_duration || 0;
      }

      if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [logs, searchTerm, sortKey, sortDir, filterAdmin, filterAccessType, filterDataCategory, dateRange]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const SortIcon = ({ colKey }: { colKey: SortKey }) => {
    if (sortKey !== colKey) return null;
    return sortDir === "asc" ? <ChevronUp className="inline h-4 w-4" /> : <ChevronDown className="inline h-4 w-4" />;
  };

  async function handleExport() {
    const response = await fetch("/api/admin/emergency/logs/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filters: { filterAdmin, filterAccessType, filterDataCategory, dateRange },
        logs: filtered,
      }),
    });

    if (response.ok) {
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `access-logs-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
    } else {
      alert("Failed to export logs");
    }
  }

  const totalAccesses = logs.length;
  const mostAccessedCategory = "Health Docs";
  const lastAccessDate = logs.length > 0 ? new Date(logs[0].access_date).toLocaleDateString() : "N/A";

  const uniqueAdmins = Array.from(new Set(logs.map(log => log.approved_by)));

  return (
    <div className="p-6 space-y-6">
      {/* Navigation Tabs */}
      <div className="flex gap-2 border-b pb-2">
        <Link href="/admin/dashboard/emergency/requests">
          <Button variant="ghost" size="sm">Pending Requests</Button>
        </Link>
        <Button variant="ghost" size="sm" className="border-b-2 border-[#0a2642]">
          Access Logs
        </Button>
        <Link href="/admin/dashboard/emergency/protocol">
          <Button variant="ghost" size="sm">Protocol Settings</Button>
        </Link>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#0a2642]">Emergency Access Logs</h1>
          <p className="text-gray-500 mt-1">Comprehensive audit trail of all emergency access grants</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Shield className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Accesses</p>
                <p className="text-2xl font-bold text-[#0a2642]">{totalAccesses}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <Database className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Most Accessed</p>
                <p className="text-2xl font-bold text-[#0a2642]">{mostAccessedCategory}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Calendar className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Last Access</p>
                <p className="text-2xl font-bold text-[#0a2642]">{lastAccessDate}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <Button onClick={handleExport} className="bg-[#0a2642] hover:bg-[#0a2642]/90">
          <Download className="mr-2 h-4 w-4" />
          Export Logs
        </Button>
      </div>

      {/* Search & Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by user, requestor, or log ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 border-0 focus:ring-0 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Sort:</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleSort("access_date")}
                  className="text-xs"
                >
                  Access Date {sortKey === "access_date" && <SortIcon colKey="access_date" />}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleSort("data_accessed")}
                  className="text-xs"
                >
                  Data Accessed {sortKey === "data_accessed" && <SortIcon colKey="data_accessed" />}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleSort("session_duration")}
                  className="text-xs"
                >
                  Duration {sortKey === "session_duration" && <SortIcon colKey="session_duration" />}
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Filter:</span>
                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger className="w-[150px] h-8">
                    <SelectValue placeholder="Date Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">Last 7 Days</SelectItem>
                    <SelectItem value="month">Last 30 Days</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterAdmin} onValueChange={setFilterAdmin}>
                  <SelectTrigger className="w-[180px] h-8">
                    <SelectValue placeholder="Approving Admin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Admins</SelectItem>
                    {uniqueAdmins.map(admin => (
                      <SelectItem key={admin} value={admin}>{admin}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filterAccessType} onValueChange={setFilterAccessType}>
                  <SelectTrigger className="w-[150px] h-8">
                    <SelectValue placeholder="Access Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="emergency">Emergency</SelectItem>
                    <SelectItem value="standard">Standard</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterDataCategory} onValueChange={setFilterDataCategory}>
                  <SelectTrigger className="w-[150px] h-8">
                    <SelectValue placeholder="Data Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="health">Health</SelectItem>
                    <SelectItem value="financial">Financial</SelectItem>
                    <SelectItem value="legal">Legal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Log ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Requestor / User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Data Accessed
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Approved By
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-[#0a2642]">{log.log_id}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <p className="font-medium text-gray-900">{log.requester_name}</p>
                        <p className="text-gray-500">→ {log.user_name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <p className="font-medium text-gray-900">{log.data_accessed}</p>
                        <p className="text-gray-500">{log.data_category}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm">
                        <p className="font-medium text-gray-900">{log.approved_by}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {new Date(log.access_date).toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedLog(log);
                          setShowDetailsModal(true);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500">No access logs found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Details Modal */}
      {showDetailsModal && selectedLog && (
        <ViewAccessLogModal
          log={selectedLog}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedLog(null);
          }}
        />
      )}
    </div>
  );
}
