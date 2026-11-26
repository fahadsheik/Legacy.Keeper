"use client";

import { useState } from "react";
import { X, FileText, Download, CheckCircle, XCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

type BackupLog = {
  id: string;
  timestamp: string;
  type: string;
  status: string;
  duration: number;
  size: string;
};

export function ViewBackupLogsModal({ onClose }: { onClose: () => void }) {
  const [logs] = useState<BackupLog[]>([
    {
      id: "1",
      timestamp: "2025-04-29T14:30:00Z",
      type: "Full Backup",
      status: "Success",
      duration: 8,
      size: "2.4 GB",
    },
    {
      id: "2",
      timestamp: "2025-04-28T14:30:00Z",
      type: "Incremental",
      status: "Success",
      duration: 3,
      size: "450 MB",
    },
    {
      id: "3",
      timestamp: "2025-04-27T14:30:00Z",
      type: "Database Only",
      status: "Success",
      duration: 5,
      size: "1.8 GB",
    },
    {
      id: "4",
      timestamp: "2025-04-26T14:30:00Z",
      type: "Full Backup",
      status: "Failed",
      duration: 2,
      size: "N/A",
    },
  ]);

  function downloadLog(logId: string) {
    alert(`Downloading log ${logId}...`);
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <FileText className="h-5 w-5 text-purple-600" />
            </div>
            <h2 className="text-xl font-semibold text-[#0a2642]">Backup Logs</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Timestamp
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Duration
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Size
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {log.type}
                    </td>
                    <td className="px-4 py-3">
                      {log.status === "Success" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircle className="h-3 w-3" />
                          Success
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          <XCircle className="h-3 w-3" />
                          Failed
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3 text-gray-400" />
                        {log.duration} min
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {log.size}
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => downloadLog(log.id)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">Backup Statistics</h3>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Total Backups</p>
                <p className="text-lg font-semibold text-gray-900">{logs.length}</p>
              </div>
              <div>
                <p className="text-gray-500">Success Rate</p>
                <p className="text-lg font-semibold text-green-600">
                  {Math.round((logs.filter(l => l.status === "Success").length / logs.length) * 100)}%
                </p>
              </div>
              <div>
                <p className="text-gray-500">Total Storage</p>
                <p className="text-lg font-semibold text-gray-900">4.65 GB</p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-6">
            <Button variant="outline" onClick={onClose} className="w-full">
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
