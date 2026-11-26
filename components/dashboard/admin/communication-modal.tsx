"use client";

import { useState } from "react";
import { X, MessageSquare, Mail, Phone, Send } from "lucide-react";
import { Button } from "@/components/ui/button";

type EmergencyRequest = {
  id: string;
  requester_name: string;
  requester_email: string;
  requester_phone: string;
};

const templates = [
  {
    id: "request_info",
    name: "Request Additional Information",
    subject: "Additional Information Required - Emergency Access Request",
    body: `Dear {name},

Thank you for submitting your emergency access request. To proceed with verification, we need additional information:

- [List required documents/information]

Please provide these documents within 24 hours to avoid delays in processing your request.

Best regards,
Emergency Access Team`,
  },
  {
    id: "verification_progress",
    name: "Verification in Progress",
    subject: "Your Emergency Access Request is Being Reviewed",
    body: `Dear {name},

We have received your emergency access request and are currently reviewing your documentation.

Our team is working to verify your information and will contact you within the next few hours with an update.

If you have any urgent questions, please call our emergency line.

Best regards,
Emergency Access Team`,
  },
  {
    id: "approved",
    name: "Request Approved",
    subject: "Emergency Access Request Approved",
    body: `Dear {name},

Your emergency access request has been approved. You will receive access credentials and instructions via secure email within the next 15 minutes.

Access will be granted for [duration] as per our emergency access protocol.

If you have any questions, please don't hesitate to contact us.

Best regards,
Emergency Access Team`,
  },
  {
    id: "denied",
    name: "Request Denied",
    subject: "Emergency Access Request - Additional Verification Required",
    body: `Dear {name},

We have reviewed your emergency access request. Unfortunately, we are unable to approve access at this time due to:

[Reason for denial]

If you believe this is an error or can provide additional documentation, please contact us immediately.

Best regards,
Emergency Access Team`,
  },
];

export function CommunicationModal({ request, onClose }: { request: EmergencyRequest; onClose: () => void }) {
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [method, setMethod] = useState<"email" | "phone">("email");

  function loadTemplate(templateId: string) {
    const template = templates.find((t) => t.id === templateId);
    if (template) {
      setSubject(template.subject);
      setMessage(template.body.replace("{name}", request.requester_name));
      setSelectedTemplate(templateId);
    }
  }

  async function handleSend() {
    const response = await fetch("/api/admin/emergency/communicate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestId: request.id,
        method,
        subject,
        message,
        recipient: method === "email" ? request.requester_email : request.requester_phone,
      }),
    });

    if (response.ok) {
      alert(`Message sent via ${method}!`);
      onClose();
    } else {
      alert("Failed to send message");
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <MessageSquare className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#0a2642]">Contact Requester</h2>
              <p className="text-sm text-gray-500">{request.requester_name}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Contact Method */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contact Method
            </label>
            <div className="flex gap-3">
              <button
                onClick={() => setMethod("email")}
                className={`flex-1 flex items-center justify-center gap-2 p-3 border rounded-lg ${
                  method === "email" ? "border-blue-500 bg-blue-50" : "border-gray-300"
                }`}
              >
                <Mail className="h-5 w-5" />
                <span>Email</span>
              </button>
              <button
                onClick={() => setMethod("phone")}
                className={`flex-1 flex items-center justify-center gap-2 p-3 border rounded-lg ${
                  method === "phone" ? "border-blue-500 bg-blue-50" : "border-gray-300"
                }`}
              >
                <Phone className="h-5 w-5" />
                <span>Phone</span>
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              {method === "email" ? request.requester_email : request.requester_phone}
            </p>
          </div>

          {/* Template Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Use Template (Optional)
            </label>
            <select
              value={selectedTemplate}
              onChange={(e) => loadTemplate(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            >
              <option value="">-- Select a template --</option>
              {templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          </div>

          {method === "email" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Email subject..."
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              rows={12}
              placeholder={method === "email" ? "Email message..." : "Phone call notes..."}
            />
          </div>

          {/* Quick Actions */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium text-gray-700 mb-2">Quick Actions:</p>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setMessage(message + "\n\nPlease call us at: 1-800-EMERGENCY")}
              >
                Add Emergency Contact
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setMessage(message + "\n\nRequest ID: " + request.id)}
              >
                Add Request ID
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setMessage(message + "\n\nEstimated response time: 2-4 hours")}
              >
                Add Response Time
              </Button>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button onClick={handleSend} className="flex-1 bg-[#0a2642] hover:bg-[#0a2642]/90">
              <Send className="mr-2 h-4 w-4" />
              Send {method === "email" ? "Email" : "SMS"}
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
