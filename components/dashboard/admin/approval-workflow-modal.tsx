"use client";

import { useState } from "react";
import { X, CheckCircle, XCircle, AlertTriangle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

type EmergencyRequest = {
  id: string;
  requester_name: string;
  account_owner_name: string;
  request_type: string;
  verification_status: string;
};

export function ApprovalWorkflowModal({ request, onClose }: { request: EmergencyRequest; onClose: () => void }) {
  const [decision, setDecision] = useState<"approve" | "reject" | null>(null);
  const [accessDuration, setAccessDuration] = useState("24");
  const [accessLevel, setAccessLevel] = useState("full");
  const [reason, setReason] = useState("");
  const [requiresSecondApproval, setRequiresSecondApproval] = useState(false);

  async function handleSubmit() {
    if (!decision) {
      alert("Please select approve or reject");
      return;
    }

    const response = await fetch("/api/admin/emergency/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestId: request.id,
        decision,
        accessDuration: decision === "approve" ? parseInt(accessDuration) : null,
        accessLevel: decision === "approve" ? accessLevel : null,
        reason,
        requiresSecondApproval,
      }),
    });

    if (response.ok) {
      alert(`Request ${decision}d successfully!`);
      onClose();
    } else {
      alert(`Failed to ${decision} request`);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#0a2642]">Approval Workflow</h2>
              <p className="text-sm text-gray-500">{request.requester_name}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Request Summary */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-3">Request Summary</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-500">Requester:</span>
                <p className="font-medium">{request.requester_name}</p>
              </div>
              <div>
                <span className="text-gray-500">Account Owner:</span>
                <p className="font-medium">{request.account_owner_name}</p>
              </div>
              <div>
                <span className="text-gray-500">Request Type:</span>
                <p className="font-medium">{request.request_type}</p>
              </div>
              <div>
                <span className="text-gray-500">Verification:</span>
                <p className="font-medium">{request.verification_status}</p>
              </div>
            </div>
          </div>

          {/* Decision */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Decision
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setDecision("approve")}
                className={`flex items-center justify-center gap-2 p-4 border-2 rounded-lg ${
                  decision === "approve"
                    ? "border-green-500 bg-green-50"
                    : "border-gray-300 hover:border-green-300"
                }`}
              >
                <CheckCircle className={`h-6 w-6 ${decision === "approve" ? "text-green-600" : "text-gray-400"}`} />
                <span className={`font-medium ${decision === "approve" ? "text-green-900" : "text-gray-700"}`}>
                  Approve
                </span>
              </button>

              <button
                onClick={() => setDecision("reject")}
                className={`flex items-center justify-center gap-2 p-4 border-2 rounded-lg ${
                  decision === "reject"
                    ? "border-red-500 bg-red-50"
                    : "border-gray-300 hover:border-red-300"
                }`}
              >
                <XCircle className={`h-6 w-6 ${decision === "reject" ? "text-red-600" : "text-gray-400"}`} />
                <span className={`font-medium ${decision === "reject" ? "text-red-900" : "text-gray-700"}`}>
                  Reject
                </span>
              </button>
            </div>
          </div>

          {decision === "approve" && (
            <>
              {/* Access Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Access Duration (hours)
                </label>
                <select
                  value={accessDuration}
                  onChange={(e) => setAccessDuration(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="1">1 hour</option>
                  <option value="6">6 hours</option>
                  <option value="12">12 hours</option>
                  <option value="24">24 hours</option>
                  <option value="48">48 hours</option>
                  <option value="72">72 hours</option>
                  <option value="168">7 days</option>
                </select>
              </div>

              {/* Access Level */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Access Level
                </label>
                <select
                  value={accessLevel}
                  onChange={(e) => setAccessLevel(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="full">Full Access - All documents and accounts</option>
                  <option value="limited">Limited Access - Essential documents only</option>
                  <option value="view">View Only - No download or modification</option>
                </select>
              </div>

              {/* Second Approval */}
              <div className="flex items-start gap-3 p-3 border rounded-lg">
                <input
                  type="checkbox"
                  id="secondApproval"
                  checked={requiresSecondApproval}
                  onChange={(e) => setRequiresSecondApproval(e.target.checked)}
                  className="mt-1 rounded"
                />
                <label htmlFor="secondApproval" className="flex-1">
                  <p className="font-medium text-gray-900">Require Second Approval</p>
                  <p className="text-sm text-gray-500">
                    Request will be escalated to senior admin for final approval
                  </p>
                </label>
              </div>
            </>
          )}

          {/* Reason/Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {decision === "approve" ? "Approval Notes" : decision === "reject" ? "Rejection Reason" : "Notes"}
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              rows={4}
              placeholder={
                decision === "approve"
                  ? "Add any notes about this approval..."
                  : decision === "reject"
                  ? "Explain why this request is being rejected..."
                  : "Add notes..."
              }
              required={decision === "reject"}
            />
          </div>

          {/* Warnings */}
          {decision === "approve" && (
            <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium">Important</p>
                <p>
                  Granting emergency access will allow the requester to view sensitive information. Ensure all
                  verification checks have been completed.
                </p>
              </div>
            </div>
          )}

          {decision === "reject" && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
              <XCircle className="h-5 w-5 text-red-600 mt-0.5" />
              <div className="text-sm text-red-800">
                <p className="font-medium">Rejection Notice</p>
                <p>The requester will be notified via email with the reason for rejection.</p>
              </div>
            </div>
          )}

          {requiresSecondApproval && (
            <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
              <Clock className="h-5 w-5 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium">Second Approval Required</p>
                <p>This request will be sent to a senior administrator for final approval.</p>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleSubmit}
              disabled={!decision}
              className={`flex-1 ${
                decision === "approve"
                  ? "bg-green-600 hover:bg-green-700"
                  : decision === "reject"
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-[#0a2642] hover:bg-[#0a2642]/90"
              }`}
            >
              {decision === "approve" ? "Approve Request" : decision === "reject" ? "Reject Request" : "Submit"}
            </Button>
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
