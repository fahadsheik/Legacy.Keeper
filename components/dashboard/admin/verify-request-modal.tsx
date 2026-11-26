"use client";

import { useState } from "react";
import { X, ShieldAlert, CheckCircle, XCircle, FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

type EmergencyRequest = {
  id: string;
  requester_name: string;
  requester_email: string;
  account_owner_name: string;
  request_type: string;
  documents_provided: number;
  documents_metadata?: any[];
};

export function VerifyRequestModal({ request, onClose }: { request: EmergencyRequest; onClose: () => void }) {
  const [verificationChecks, setVerificationChecks] = useState({
    identity: false,
    relationship: false,
    documentation: false,
    authorization: false,
  });

  const [notes, setNotes] = useState("");
  const [downloadingDoc, setDownloadingDoc] = useState<string | null>(null);

  const documents = request.documents_metadata || [];

  function toggleCheck(key: keyof typeof verificationChecks) {
    setVerificationChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  const allChecked = Object.values(verificationChecks).every((v) => v);

  async function handleDownloadDocument(storagePath: string, fileName: string) {
    try {
      setDownloadingDoc(storagePath);
      
      // Call API to generate signed URL
      const response = await fetch("/api/admin/emergency/document-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId: request.id,
          storagePath,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate download URL");
      }

      const data = await response.json();
      
      // Open document in new tab
      window.open(data.signedUrl, "_blank");
    } catch (error) {
      console.error("Error downloading document:", error);
      alert("Failed to download document. Please try again.");
    } finally {
      setDownloadingDoc(null);
    }
  }

  async function handleSubmitVerification() {
    const response = await fetch("/api/admin/emergency/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestId: request.id,
        checks: verificationChecks,
        notes,
        status: allChecked ? "Verified" : "Needs Review",
      }),
    });

    if (response.ok) {
      alert("Verification submitted successfully!");
      onClose();
    } else {
      alert("Failed to submit verification");
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <ShieldAlert className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#0a2642]">Verify Emergency Request</h2>
              <p className="text-sm text-gray-500">{request.requester_name}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Request Details */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-3">Request Details</h3>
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
                <span className="text-gray-500">Email:</span>
                <p className="font-medium">{request.requester_email}</p>
              </div>
            </div>
          </div>

          {/* Verification Checklist */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Verification Checklist</h3>
            <div className="space-y-3">
              <label className="flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={verificationChecks.identity}
                  onChange={() => toggleCheck("identity")}
                  className="mt-1 rounded"
                />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Identity Verification</p>
                  <p className="text-sm text-gray-500">Government-issued ID matches requester information</p>
                </div>
                {verificationChecks.identity && <CheckCircle className="h-5 w-5 text-green-600" />}
              </label>

              <label className="flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={verificationChecks.relationship}
                  onChange={() => toggleCheck("relationship")}
                  className="mt-1 rounded"
                />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Relationship Verification</p>
                  <p className="text-sm text-gray-500">Confirmed relationship to account owner</p>
                </div>
                {verificationChecks.relationship && <CheckCircle className="h-5 w-5 text-green-600" />}
              </label>

              <label className="flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={verificationChecks.documentation}
                  onChange={() => toggleCheck("documentation")}
                  className="mt-1 rounded"
                />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Documentation Complete</p>
                  <p className="text-sm text-gray-500">All required documents provided and valid</p>
                </div>
                {verificationChecks.documentation && <CheckCircle className="h-5 w-5 text-green-600" />}
              </label>

              <label className="flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={verificationChecks.authorization}
                  onChange={() => toggleCheck("authorization")}
                  className="mt-1 rounded"
                />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Legal Authorization</p>
                  <p className="text-sm text-gray-500">Legal authority to access account confirmed</p>
                </div>
                {verificationChecks.authorization && <CheckCircle className="h-5 w-5 text-green-600" />}
              </label>
            </div>
          </div>

          {/* Documents */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Submitted Documents</h3>
            {documents.length === 0 ? (
              <p className="text-sm text-gray-500 p-4 border rounded-lg">No documents uploaded</p>
            ) : (
              <div className="space-y-2">
                {documents.map((doc: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{doc.name}</p>
                        <p className="text-xs text-gray-500">
                          {doc.type} • {new Date(doc.uploaded_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => handleDownloadDocument(doc.storage_path, doc.name)}
                      disabled={downloadingDoc === doc.storage_path}
                    >
                      {downloadingDoc === doc.storage_path ? (
                        <Clock className="h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Verification Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              rows={4}
              placeholder="Add any notes about the verification process..."
            />
          </div>

          {/* Status */}
          {allChecked && (
            <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-md">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="text-sm text-green-800 font-medium">All verification checks passed</span>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button onClick={handleSubmitVerification} className="flex-1 bg-[#0a2642] hover:bg-[#0a2642]/90">
              Submit Verification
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
