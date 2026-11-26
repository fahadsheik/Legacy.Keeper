"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Activity, Calendar, User } from "lucide-react";

type Role = {
  id: string;
  name: string;
};

type AuditLog = {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  details: string;
};

export function ViewAuditLogsModal({
  role,
  open,
  onClose,
}: {
  role: Role | null;
  open: boolean;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    if (role && open) {
      fetchAuditLogs();
    }
  }, [role, open]);

  const fetchAuditLogs = async () => {
    if (!role) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/roles/audit-logs?roleId=${role.id}`);
      const result = await response.json();
      
      if (response.ok) {
        setLogs(result.logs || []);
      }
    } catch (error) {
      console.error("Failed to fetch audit logs:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Audit Logs</DialogTitle>
          <DialogDescription>
            Activity history for role: <span className="font-semibold">{role?.name}</span>
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0a2642]" />
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Activity className="h-12 w-12 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No audit logs found</p>
            </div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-blue-600" />
                    <span className="font-medium text-sm text-gray-900">{log.action}</span>
                  </div>
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
                  <User className="h-3 w-3" />
                  <span>{log.user}</span>
                </div>
                <p className="text-xs text-gray-500">{log.details}</p>
              </div>
            ))
          )}
        </div>

        <div className="flex justify-end pt-4">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
