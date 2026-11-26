"use client";

import { useState, useMemo, useEffect } from "react";
import {
  ShieldAlert, Clock, CheckCircle, XCircle, MessageSquare, FileText,
  AlertTriangle, User, Calendar, Phone, Mail, ChevronDown, ChevronUp,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VerifyRequestModal } from "./verify-request-modal";
import { CommunicationModal } from "./communication-modal";
import { ApprovalWorkflowModal } from "./approval-workflow-modal";
import { getRequestSLAStatus, isSLABreached, isSLACritical, countRequestsBySLAStatus } from "@/lib/emergency/sla-utils";

type EmergencyRequest = {
  id: string;
  requester_name: string;
  requester_email: string;
  requester_phone: string;
  account_owner_name: string; // Updated to match API
  request_type: string;
  verification_status: string;
  priority: string;
  submitted_at: string;
  sla_deadline: string;
  time_remaining_minutes: number; // Updated to match API
  documents_provided: number;
  documents_metadata?: any[]; // Added for document handling
  notes?: string;
  status?: string; // Added for status tracking
};

type SortKey = "submitted_at" | "time_remaining" | "priority";
type SortDir = "asc" | "desc";

function priorityBadge(priority: string) {
  const styles = {
    urgent: "bg-red-100 text-red-800",
    high: "bg-orange-100 text-orange-800",
    normal: "bg-blue-100 text-blue-800",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[priority.toLowerCase() as keyof typeof styles] || "bg-gray-100 text-gray-800"}`}>
      {priority}
    </span>
  );
}

function verificationBadge(status: string) {
  const styles = {
    verified: "bg-green-100 text-green-800",
    pending: "bg-yellow-100 text-yellow-800",
    "in review": "bg-blue-100 text-blue-800",
    rejected: "bg-red-100 text-red-800",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status.toLowerCase() as keyof typeof styles] || "bg-gray-100 text-gray-800"}`}>
      {status}
    </span>
  );
}

function CountdownTimer({ minutes }: { minutes: number }) {
  const [timeLeft, setTimeLeft] = useState(minutes);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => Math.max(prev - 1, prev)); // Don't go below current value for breached
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  const isCritical = timeLeft < 15 && timeLeft >= 0;
  const isBreached = timeLeft < 0;
  const hours = Math.floor(Math.abs(timeLeft) / 60);
  const mins = Math.abs(timeLeft) % 60;

  return (
    <div className={`flex items-center gap-1 ${isCritical || isBreached ? "text-red-600 font-semibold" : "text-gray-600"}`}>
      <Clock className={`h-4 w-4 ${isCritical ? "animate-pulse" : ""}`} />
      <span className="text-sm font-medium">
        {isBreached && "-"}
        {hours > 0 ? `${hours}h ${mins}m` : `${mins}m`}
      </span>
    </div>
  );
}

export function EmergencyRequestsClient() {
  const [sortKey, setSortKey] = useState<SortKey>("time_remaining");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");

  const [selectedRequest, setSelectedRequest] = useState<EmergencyRequest | null>(null);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showCommunicationModal, setShowCommunicationModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);

  // Data fetching state
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch emergency requests from API
  async function fetchRequests() {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch("/api/admin/emergency/requests");
      
      if (!response.ok) {
        throw new Error("Failed to fetch emergency requests");
      }
      
      const data = await response.json();
      setRequests(data.requests || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      console.error("Error fetching emergency requests:", err);
    } finally {
      setLoading(false);
    }
  }

  // Fetch data on component mount
  useEffect(() => {
    fetchRequests();
  }, []);

  const filtered = useMemo(() => {
    let result = requests;

    if (filterStatus !== "all") {
      result = result.filter(r => r.verification_status.toLowerCase() === filterStatus);
    }
    if (filterPriority !== "all") {
      result = result.filter(r => r.priority.toLowerCase() === filterPriority);
    }

    // Sort the requests
    result.sort((a, b) => {
      // ALWAYS put SLA Breached requests at the top, regardless of sort order
      const aBreached = isSLABreached(a);
      const bBreached = isSLABreached(b);
      
      if (aBreached && !bBreached) return -1;
      if (!aBreached && bBreached) return 1;
      
      // If both breached or both not breached, apply normal sorting
      let aVal: any = a[sortKey];
      let bVal: any = b[sortKey];

      if (sortKey === "submitted_at") {
        aVal = new Date(a.submitted_at).getTime();
        bVal = new Date(b.submitted_at).getTime();
      } else if (sortKey === "time_remaining") {
        aVal = a.time_remaining_minutes;
        bVal = b.time_remaining_minutes;
      } else if (sortKey === "priority") {
        const priorityOrder = { urgent: 0, high: 1, normal: 2 };
        aVal = priorityOrder[a.priority.toLowerCase() as keyof typeof priorityOrder];
        bVal = priorityOrder[b.priority.toLowerCase() as keyof typeof priorityOrder];
      }

      if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [requests, sortKey, sortDir, filterStatus, filterPriority]);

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

  // Calculate SLA statistics
  const slaStats = useMemo(() => countRequestsBySLAStatus(requests), [requests]);
  const avgApprovalTime = 18; // minutes
  const totalThisMonth = 24;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#0a2642]">Emergency Access Requests</h1>
          <p className="text-gray-500 mt-1">Review and approve emergency access requests</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-red-100 rounded-lg">
                <ShieldAlert className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Pending Requests</p>
                <p className="text-2xl font-bold text-[#0a2642]">{requests.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Avg Approval Time</p>
                <p className="text-2xl font-bold text-[#0a2642]">{avgApprovalTime} min</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-orange-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">SLA Breached</p>
                <p className="text-2xl font-bold text-[#0a2642]">{slaStats.breached}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Stats */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span className="text-gray-600">Total Accesses (This Month): <span className="font-semibold">{totalThisMonth}</span></span>
            </div>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-gray-400" />
              <span className="text-gray-600">Last Protocol Update: <span className="font-semibold">Apr 20</span></span>
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-gray-400" />
              <span className="text-gray-600">Escalations: <span className="font-semibold">2</span></span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Sort:</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleSort("time_remaining")}
                className="text-xs"
              >
                Time Remaining {sortKey === "time_remaining" && <SortIcon colKey="time_remaining" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleSort("priority")}
                className="text-xs"
              >
                Priority {sortKey === "priority" && <SortIcon colKey="priority" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleSort("submitted_at")}
                className="text-xs"
              >
                Submitted {sortKey === "submitted_at" && <SortIcon colKey="submitted_at" />}
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Filter:</span>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[150px] h-8">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in review">In Review</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterPriority} onValueChange={setFilterPriority}>
                <SelectTrigger className="w-[150px] h-8">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading && (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="flex flex-col items-center gap-3">
              <Clock className="h-8 w-8 text-gray-400 animate-spin" />
              <p className="text-gray-600">Loading emergency requests...</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error State */}
      {error && !loading && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-md">
              <XCircle className="h-5 w-5 text-red-600 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium text-red-900">Error Loading Requests</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={fetchRequests}
                  className="mt-3"
                >
                  Try Again
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Requests Table */}
      {!loading && !error && (
        <div className="space-y-4">
        {filtered.map((request) => {
          const slaStatus = getRequestSLAStatus(request);
          const isBreached = slaStatus === 'SLA Breached';
          const isCritical = slaStatus === 'SLA Critical';
          
          return (
          <Card 
            key={request.id} 
            className={`${isCritical || isBreached ? "border-red-500 border-2 shadow-lg" : ""}`}
          >
            <CardContent className="p-6">
              {/* SLA Status Badge */}
              {(isCritical || isBreached) && (
                <div className="mb-3">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                    isBreached 
                      ? "bg-red-600 text-white" 
                      : "bg-orange-500 text-white animate-pulse"
                  }`}>
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    {isBreached ? "SLA BREACHED" : "SLA CRITICAL"}
                  </span>
                </div>
              )}
              
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-[#0a2642]">{request.requester_name}</h3>
                    {priorityBadge(request.priority)}
                    {verificationBadge(request.verification_status)}
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <User className="h-4 w-4" />
                      <span>Account Owner: <span className="font-medium">{request.account_owner_name}</span></span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <FileText className="h-4 w-4" />
                      <span>Type: <span className="font-medium">{request.request_type}</span></span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Mail className="h-4 w-4" />
                      <span>{request.requester_email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Phone className="h-4 w-4" />
                      <span>{request.requester_phone}</span>
                    </div>
                  </div>
                  {request.notes && (
                    <p className="text-sm text-gray-600 mt-2 italic">{request.notes}</p>
                  )}
                </div>

                <div className="text-right">
                  <CountdownTimer minutes={request.time_remaining_minutes} />
                  <p className="text-xs text-gray-500 mt-1">
                    SLA: {new Date(request.sla_deadline).toLocaleTimeString()}
                  </p>
                  <p className="text-xs text-gray-500">
                    Docs: {request.documents_provided}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t">
                <Button
                  size="sm"
                  onClick={() => {
                    setSelectedRequest(request);
                    setShowVerifyModal(true);
                  }}
                  className="bg-[#0a2642] hover:bg-[#0a2642]/90"
                >
                  <ShieldAlert className="mr-2 h-4 w-4" />
                  Verify
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSelectedRequest(request);
                    setShowCommunicationModal(true);
                  }}
                >
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Contact
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSelectedRequest(request);
                    setShowApprovalModal(true);
                  }}
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Approve/Reject
                </Button>
              </div>
            </CardContent>
          </Card>
        )})}
      </div>
      )}

      {/* Modals */}
      {showVerifyModal && selectedRequest && (
        <VerifyRequestModal
          request={selectedRequest}
          onClose={() => {
            setShowVerifyModal(false);
            setSelectedRequest(null);
            fetchRequests(); // Refresh data after verification
          }}
        />
      )}
      {showCommunicationModal && selectedRequest && (
        <CommunicationModal
          request={selectedRequest}
          onClose={() => {
            setShowCommunicationModal(false);
            setSelectedRequest(null);
            fetchRequests(); // Refresh data after communication
          }}
        />
      )}
      {showApprovalModal && selectedRequest && (
        <ApprovalWorkflowModal
          request={selectedRequest}
          onClose={() => {
            setShowApprovalModal(false);
            setSelectedRequest(null);
            fetchRequests(); // Refresh data after approval/rejection
          }}
        />
      )}
    </div>
  );
}
