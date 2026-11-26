"use client";

import { X, Shield, User, Database, Clock, MapPin, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";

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

export function ViewAccessLogModal({ log, onClose }: { log: AccessLog; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Shield className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#0a2642]">Access Log Details</h2>
              <p className="text-sm text-gray-500">Log ID: {log.log_id}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Access Information */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <Shield className="h-5 w-5 text-blue-600" />
              Access Information
            </h3>
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-500">Access Type</p>
                <p className="font-medium text-gray-900">{log.access_type}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Data Category</p>
                <p className="font-medium text-gray-900">{log.data_category}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Access Date & Time</p>
                <p className="font-medium text-gray-900">{new Date(log.access_date).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Access Duration</p>
                <p className="font-medium text-gray-900">{log.access_duration} hours</p>
              </div>
              {log.session_duration && (
                <div>
                  <p className="text-sm text-gray-500">Session Duration</p>
                  <p className="font-medium text-gray-900">{log.session_duration} minutes</p>
                </div>
              )}
              {log.ip_address && (
                <div>
                  <p className="text-sm text-gray-500">IP Address</p>
                  <p className="font-medium text-gray-900">{log.ip_address}</p>
                </div>
              )}
            </div>
          </div>

          {/* Requestor Information */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <User className="h-5 w-5 text-green-600" />
              Requestor Information
            </h3>
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-500">Name</p>
                <p className="font-medium text-gray-900">{log.requester_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium text-gray-900">{log.requester_email}</p>
              </div>
              <div className="col-span-2">
                <p className="text-sm text-gray-500">Verification Method</p>
                <p className="font-medium text-gray-900">{log.verification_method}</p>
              </div>
            </div>
          </div>

          {/* Account Owner Information */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <User className="h-5 w-5 text-purple-600" />
              Account Owner Information
            </h3>
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-500">Name</p>
                <p className="font-medium text-gray-900">{log.user_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium text-gray-900">{log.user_email}</p>
              </div>
            </div>
          </div>

          {/* Data Accessed */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <Database className="h-5 w-5 text-orange-600" />
              Data Accessed
            </h3>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="font-medium text-gray-900">{log.data_accessed}</p>
            </div>
          </div>

          {/* Actions Performed */}
          {log.actions_performed && log.actions_performed.length > 0 && (
            <div>
              <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Activity className="h-5 w-5 text-red-600" />
                Actions Performed
              </h3>
              <div className="p-4 bg-gray-50 rounded-lg">
                <ul className="space-y-2">
                  {log.actions_performed.map((action, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm text-gray-900">
                      <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Approving Administrator */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <Shield className="h-5 w-5 text-indigo-600" />
              Approving Administrator
            </h3>
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-500">Name</p>
                <p className="font-medium text-gray-900">{log.approved_by}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium text-gray-900">{log.approved_by_email}</p>
              </div>
            </div>
          </div>

          {/* Compliance Information */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-medium text-blue-900 mb-2">Compliance Information</h3>
            <p className="text-sm text-blue-800">
              This access log is maintained for compliance and audit purposes. All emergency access grants are
              monitored and reviewed regularly to ensure proper authorization and data protection.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button onClick={onClose} className="w-full bg-[#0a2642] hover:bg-[#0a2642]/90">
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
