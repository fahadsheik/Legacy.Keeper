"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Database, Play, FileText, Zap, ChevronUp, ChevronDown,
  Search, Calendar, Activity, Clock, AlertTriangle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScheduleMaintenanceModal } from "./schedule-maintenance-modal";
import { RunBackupModal } from "./run-backup-modal";
import { ViewBackupLogsModal } from "./view-backup-logs-modal";
import { OptimizePerformanceModal } from "./optimize-performance-modal";

type MaintenanceTask = {
  id: string;
  name: string;
  status: string;
  scheduled_date?: string;
  last_performed?: string;
  impact: string;
  task_type: string;
  duration?: number;
  created: string;
  updated: string;
};

type SortKey = "scheduled_date" | "task_type" | "duration";
type SortDir = "asc" | "desc";

function statusBadge(status: string) {
  const styles = {
    completed: "bg-green-100 text-green-800",
    scheduled: "bg-blue-100 text-blue-800",
    "in progress": "bg-yellow-100 text-yellow-800",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status.toLowerCase() as keyof typeof styles] || "bg-gray-100 text-gray-800"}`}>
      {status}
    </span>
  );
}

function impactBadge(impact: string) {
  const styles = {
    high: "bg-red-100 text-red-800",
    medium: "bg-orange-100 text-orange-800",
    low: "bg-green-100 text-green-800",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[impact.toLowerCase() as keyof typeof styles] || "bg-gray-100 text-gray-800"}`}>
      {impact}
    </span>
  );
}

export function MaintenanceClient() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("scheduled_date");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [filterTaskType, setFilterTaskType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterImpact, setFilterImpact] = useState<string>("all");

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [showOptimizeModal, setShowOptimizeModal] = useState(false);

  // Mock data
  const tasks: MaintenanceTask[] = [
    {
      id: "1",
      name: "Database Backup",
      status: "Completed",
      scheduled_date: "2025-05-02",
      last_performed: "2025-04-29",
      impact: "High",
      task_type: "Backup",
      duration: 45,
      created: "2025-04-01T10:00:00Z",
      updated: "2025-04-29T14:30:00Z",
    },
    {
      id: "2",
      name: "Performance Check",
      status: "Scheduled",
      scheduled_date: "2025-05-02",
      last_performed: "2025-04-25",
      impact: "Medium",
      task_type: "Performance Optimization",
      duration: 30,
      created: "2025-04-01T10:00:00Z",
      updated: "2025-04-25T16:00:00Z",
    },
    {
      id: "3",
      name: "Security Patch",
      status: "In Progress",
      scheduled_date: undefined,
      last_performed: "2025-04-28",
      impact: "High",
      task_type: "Security Patch",
      duration: 60,
      created: "2025-04-28T09:00:00Z",
      updated: "2025-04-28T09:30:00Z",
    },
  ];

  const filtered = useMemo(() => {
    let result = tasks.filter(t =>
      t.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filterTaskType !== "all") {
      result = result.filter(t => t.task_type === filterTaskType);
    }
    if (filterStatus !== "all") {
      result = result.filter(t => t.status.toLowerCase() === filterStatus);
    }
    if (filterImpact !== "all") {
      result = result.filter(t => t.impact.toLowerCase() === filterImpact);
    }

    result.sort((a, b) => {
      let aVal: any = a[sortKey];
      let bVal: any = b[sortKey];

      if (sortKey === "scheduled_date") {
        aVal = a.scheduled_date || "";
        bVal = b.scheduled_date || "";
      } else if (sortKey === "task_type") {
        aVal = a.task_type;
        bVal = b.task_type;
      } else if (sortKey === "duration") {
        aVal = a.duration || 0;
        bVal = b.duration || 0;
      }

      if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [tasks, searchTerm, sortKey, sortDir, filterTaskType, filterStatus, filterImpact]);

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

  return (
    <div className="p-6 space-y-6">
      {/* Navigation Tabs */}
      <div className="flex gap-2 border-b pb-2">
        <Link href="/admin/dashboard/access-controls">
          <Button variant="ghost" size="sm">Access Controls</Button>
        </Link>
        <Link href="/admin/dashboard/feature-management">
          <Button variant="ghost" size="sm">Feature Management</Button>
        </Link>
        <Button variant="ghost" size="sm" className="border-b-2 border-[#0a2642]">
          Maintenance
        </Button>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#0a2642]">System Maintenance</h1>
          <p className="text-gray-500 mt-1">Manage backups, scheduling, and performance optimization</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Last Backup</p>
                <p className="text-2xl font-bold text-[#0a2642]">2h ago</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <Calendar className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Next Maintenance</p>
                <p className="text-2xl font-bold text-[#0a2642]">May 2</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Activity className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Uptime</p>
                <p className="text-2xl font-bold text-[#0a2642]">99.98%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setShowScheduleModal(true)} className="bg-[#0a2642] hover:bg-[#0a2642]/90">
          <Calendar className="mr-2 h-4 w-4" />
          Schedule Maintenance
        </Button>
        <Button onClick={() => setShowBackupModal(true)} variant="outline">
          <Play className="mr-2 h-4 w-4" />
          Run Backup Now
        </Button>
        <Button onClick={() => setShowLogsModal(true)} variant="outline">
          <FileText className="mr-2 h-4 w-4" />
          View Backup Logs
        </Button>
        <Button onClick={() => setShowOptimizeModal(true)} variant="outline">
          <Zap className="mr-2 h-4 w-4" />
          Optimize Performance
        </Button>
      </div>

      {/* Sorting & Filtering */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search tasks..."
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
                  onClick={() => toggleSort("scheduled_date")}
                  className="text-xs"
                >
                  Scheduled Date {sortKey === "scheduled_date" && <SortIcon colKey="scheduled_date" />}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleSort("task_type")}
                  className="text-xs"
                >
                  Task Type {sortKey === "task_type" && <SortIcon colKey="task_type" />}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleSort("duration")}
                  className="text-xs"
                >
                  Duration {sortKey === "duration" && <SortIcon colKey="duration" />}
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Filter:</span>
                <Select value={filterTaskType} onValueChange={setFilterTaskType}>
                  <SelectTrigger className="w-[180px] h-8">
                    <SelectValue placeholder="Task Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="Backup">Backup</SelectItem>
                    <SelectItem value="Security Patch">Security Patch</SelectItem>
                    <SelectItem value="Performance Optimization">Performance Optimization</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[150px] h-8">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="in progress">In Progress</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterImpact} onValueChange={setFilterImpact}>
                  <SelectTrigger className="w-[150px] h-8">
                    <SelectValue placeholder="Impact" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Impact</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Task Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Scheduled Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Performed
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Impact
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filtered.map((task) => (
                  <tr key={task.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{task.name}</div>
                      <div className="text-xs text-gray-500">{task.task_type}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {statusBadge(task.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {task.scheduled_date ? new Date(task.scheduled_date).toLocaleDateString() : "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {task.last_performed ? new Date(task.last_performed).toLocaleDateString() : "Never"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {impactBadge(task.impact)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      {showScheduleModal && <ScheduleMaintenanceModal onClose={() => setShowScheduleModal(false)} />}
      {showBackupModal && <RunBackupModal onClose={() => setShowBackupModal(false)} />}
      {showLogsModal && <ViewBackupLogsModal onClose={() => setShowLogsModal(false)} />}
      {showOptimizeModal && <OptimizePerformanceModal onClose={() => setShowOptimizeModal(false)} />}
    </div>
  );
}
