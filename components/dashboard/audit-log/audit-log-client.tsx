"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Shield, 
  CheckCircle, 
  XCircle, 
  Clock,
  User,
  FileText,
  DollarSign,
  Settings,
  AlertTriangle
} from "lucide-react";
import { format } from "date-fns";

interface AuditLog {
  id: string;
  action: string;
  description: string;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
  status: "SUCCESS" | "FAILED" | "WARNING";
  details: Record<string, any>;
}

interface AuditLogClientProps {
  auditLogs: AuditLog[];
}

export function AuditLogClient({ auditLogs: initialAuditLogs }: AuditLogClientProps) {
  const [auditLogs] = useState(initialAuditLogs);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterAction, setFilterAction] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const getActionIcon = (action: string) => {
    switch (action) {
      case "LOGIN":
      case "LOGOUT":
      case "FAILED_LOGIN":
        return <User className="h-4 w-4" />;
      case "CREATE_TRANSACTION":
      case "UPDATE_TRANSACTION":
      case "DELETE_TRANSACTION":
        return <DollarSign className="h-4 w-4" />;
      case "UPLOAD_DOCUMENT":
      case "DELETE_DOCUMENT":
        return <FileText className="h-4 w-4" />;
      case "UPDATE_PROFILE":
      case "CHANGE_PASSWORD":
      case "ADD_NOMINEE":
      case "REMOVE_NOMINEE":
        return <Settings className="h-4 w-4" />;
      default:
        return <Shield className="h-4 w-4" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "FAILED":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "WARNING":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return "bg-green-100 text-green-800";
      case "FAILED":
        return "bg-red-100 text-red-800";
      case "WARNING":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSearch = log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesAction = filterAction === "all" || log.action === filterAction;
    const matchesStatus = filterStatus === "all" || log.status === filterStatus;
    
    return matchesSearch && matchesAction && matchesStatus;
  });

  const uniqueActions = Array.from(new Set(auditLogs.map(log => log.action)));

  const exportLogs = () => {
    const csvContent = [
      ["Timestamp", "Action", "Description", "Status", "IP Address", "User Agent"],
      ...filteredLogs.map(log => [
        format(log.timestamp, "yyyy-MM-dd HH:mm:ss"),
        log.action,
        log.description,
        log.status,
        log.ipAddress,
        log.userAgent
      ])
    ].map(row => row.map(cell => `"${cell}"`).join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-log-${format(new Date(), "yyyy-MM-dd")}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
          <p className="text-gray-600">Track all activities and changes in your account</p>
        </div>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-gray-500" />
          <Badge variant="outline">Security & Compliance</Badge>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Activity History</CardTitle>
              <CardDescription>
                Complete log of all actions performed on your account
              </CardDescription>
            </div>
            <Button variant="outline" onClick={exportLogs}>
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search activities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterAction} onValueChange={setFilterAction}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Filter by action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                {uniqueActions.map(action => (
                  <SelectItem key={action} value={action}>
                    {action.replace(/_/g, " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="SUCCESS">Success</SelectItem>
                <SelectItem value="FAILED">Failed</SelectItem>
                <SelectItem value="WARNING">Warning</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Audit Log Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead className="w-[100px]">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <Shield className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No audit logs found</h3>
                      <p className="text-gray-500">
                        {searchQuery || filterAction !== "all" || filterStatus !== "all"
                          ? "Try adjusting your filters to see more logs."
                          : "Activity logs will appear here as you use the application."}
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLogs.map((log) => (
                    <TableRow key={log.id} className="hover:bg-gray-50">
                      <TableCell className="font-mono text-sm">
                        {format(log.timestamp, "MMM dd, yyyy HH:mm:ss")}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getActionIcon(log.action)}
                          <span className="font-medium">
                            {log.action.replace(/_/g, " ")}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {log.description}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(log.status)}
                          <Badge variant="outline" className={getStatusColor(log.status)}>
                            {log.status}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {log.ipAddress}
                      </TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => setSelectedLog(log)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-2">
                                {getActionIcon(log.action)}
                                Audit Log Details
                              </DialogTitle>
                              <DialogDescription>
                                Detailed information about this activity
                              </DialogDescription>
                            </DialogHeader>
                            {selectedLog && (
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <Label className="text-sm font-medium text-gray-500">Timestamp</Label>
                                    <p className="font-mono text-sm">
                                      {format(selectedLog.timestamp, "MMMM dd, yyyy 'at' HH:mm:ss")}
                                    </p>
                                  </div>
                                  <div>
                                    <Label className="text-sm font-medium text-gray-500">Status</Label>
                                    <div className="flex items-center gap-2 mt-1">
                                      {getStatusIcon(selectedLog.status)}
                                      <Badge className={getStatusColor(selectedLog.status)}>
                                        {selectedLog.status}
                                      </Badge>
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  <Label className="text-sm font-medium text-gray-500">Action</Label>
                                  <p className="font-medium">{selectedLog.action.replace(/_/g, " ")}</p>
                                </div>
                                <div>
                                  <Label className="text-sm font-medium text-gray-500">Description</Label>
                                  <p>{selectedLog.description}</p>
                                </div>
                                <div>
                                  <Label className="text-sm font-medium text-gray-500">IP Address</Label>
                                  <p className="font-mono text-sm">{selectedLog.ipAddress}</p>
                                </div>
                                <div>
                                  <Label className="text-sm font-medium text-gray-500">User Agent</Label>
                                  <p className="text-sm text-gray-600 break-all">{selectedLog.userAgent}</p>
                                </div>
                                {Object.keys(selectedLog.details).length > 0 && (
                                  <div>
                                    <Label className="text-sm font-medium text-gray-500">Additional Details</Label>
                                    <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                                      <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                                        {JSON.stringify(selectedLog.details, null, 2)}
                                      </pre>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Summary */}
          {filteredLogs.length > 0 && (
            <div className="mt-6 flex items-center justify-between text-sm text-gray-500">
              <p>
                Showing {filteredLogs.length} of {auditLogs.length} activities
              </p>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>{auditLogs.filter(log => log.status === "SUCCESS").length} successful</span>
                </div>
                <div className="flex items-center gap-1">
                  <XCircle className="h-4 w-4 text-red-500" />
                  <span>{auditLogs.filter(log => log.status === "FAILED").length} failed</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}