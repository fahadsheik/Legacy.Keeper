"use client";

import { useState, useMemo } from "react";
import { EmergencyTabs } from "./emergency-tabs";
import { ProtocolStatsBar } from "./protocol-stats-bar";
import { ProtocolFilters } from "./protocol-filters";
import { ProtocolTable } from "./protocol-table";
import { ProtocolDetailPanel } from "./protocol-detail-panel";
import { NotificationTool } from "./notification-tool";

export type ProtocolTrigger =
  | "SLA Breach"
  | "Verification Delay"
  | "Legal / Compliance"
  | "Payment Dispute"
  | "User Complaint"
  | "Emergency Access";

export type ProtocolSeverity = "critical" | "high" | "medium";

export interface StakeholderContact {
  name: string;
  role: string;
  email: string;
  phone: string;
  responseTime: string;
}

export interface DecisionStep {
  step: number;
  condition: string;
  action: string;
  timeLimit: string;
  nextIfYes: number | "resolve";
  nextIfNo: number | "escalate";
}

export interface DocumentRequirement {
  name: string;
  required: boolean;
  description: string;
}

export interface Protocol {
  id: string;
  name: string;
  trigger: ProtocolTrigger;
  severity: ProtocolSeverity;
  triggerCondition: string;
  lastUpdated: string;
  owner: string;
  slaMinutes: number;
  description: string;
  steps: DecisionStep[];
  stakeholders: StakeholderContact[];
  documents: DocumentRequirement[];
  notificationTargets: string[];
  timeSensitive: boolean;
}

export const PROTOCOLS: Protocol[] = [
  {
    id: "P001", name: "Critical SLA Breach",
    trigger: "SLA Breach", severity: "critical",
    triggerCondition: "SLA < 15 min", lastUpdated: "2025-04-20",
    owner: "Senior Support Manager", slaMinutes: 15, timeSensitive: true,
    description: "Immediate escalation protocol when a ticket's SLA drops below 15 minutes without resolution.",
    steps: [
      { step: 1, condition: "Is ticket assigned to an agent?", action: "Check assignment status in dashboard", timeLimit: "2 min", nextIfYes: 2, nextIfNo: "escalate" },
      { step: 2, condition: "Has agent responded in last 10 min?", action: "Review last activity timestamp", timeLimit: "1 min", nextIfYes: 3, nextIfNo: "escalate" },
      { step: 3, condition: "Is issue resolvable within SLA?", action: "Assess complexity and attempt resolution", timeLimit: "10 min", nextIfYes: "resolve", nextIfNo: "escalate" },
    ],
    stakeholders: [
      { name: "Riya Kapoor",    role: "Senior Support Agent",   email: "riya@legacykeeper.in",    phone: "+91 98765 00001", responseTime: "5 min" },
      { name: "Amit Tiwari",   role: "Support Manager",        email: "amit@legacykeeper.in",    phone: "+91 98765 00002", responseTime: "10 min" },
      { name: "Priya Nair",    role: "Operations Manager",     email: "ops@legacykeeper.in",     phone: "+91 98765 00003", responseTime: "15 min" },
    ],
    documents: [
      { name: "Ticket Screenshot",    required: true,  description: "Screenshot of the ticket with SLA timer visible" },
      { name: "Agent Activity Log",   required: true,  description: "Export of agent activity for the ticket" },
      { name: "Escalation Form",      required: false, description: "Internal escalation form (optional for SLA breach)" },
    ],
    notificationTargets: ["Support Manager", "Operations Manager"],
  },
  {
    id: "P002", name: "High-Priority Escalation",
    trigger: "Verification Delay", severity: "high",
    triggerCondition: "Verification > 1 hr", lastUpdated: "2025-04-15",
    owner: "Verification Team Lead", slaMinutes: 60, timeSensitive: true,
    description: "Protocol for emergency access verification requests that have been pending for over 1 hour.",
    steps: [
      { step: 1, condition: "Are all required documents uploaded?", action: "Check document checklist in verification queue", timeLimit: "5 min", nextIfYes: 2, nextIfNo: 3 },
      { step: 2, condition: "Are documents authentic and valid?", action: "Verify document authenticity manually", timeLimit: "20 min", nextIfYes: "resolve", nextIfNo: "escalate" },
      { step: 3, condition: "Has requestor been contacted for missing docs?", action: "Send info request template via email", timeLimit: "5 min", nextIfYes: 4, nextIfNo: 3 },
      { step: 4, condition: "Has requestor responded within 30 min?", action: "Wait for document upload", timeLimit: "30 min", nextIfYes: 2, nextIfNo: "escalate" },
    ],
    stakeholders: [
      { name: "Karan Mehta",   role: "Verification Specialist", email: "karan@legacykeeper.in",   phone: "+91 98765 00004", responseTime: "10 min" },
      { name: "Divya Sharma",  role: "Verification Team Lead",  email: "divya@legacykeeper.in",   phone: "+91 98765 00005", responseTime: "15 min" },
      { name: "Legal Team",    role: "Legal Counsel",           email: "legal@legacykeeper.in",   phone: "+91 98765 00006", responseTime: "30 min" },
    ],
    documents: [
      { name: "Death Certificate",    required: true,  description: "Official death certificate from government authority" },
      { name: "Government ID",        required: true,  description: "Valid government-issued photo ID of requestor" },
      { name: "Proof of Relationship",required: true,  description: "Marriage certificate, birth certificate, or legal document" },
      { name: "Legal Authorization",  required: false, description: "Court order or power of attorney (if applicable)" },
    ],
    notificationTargets: ["Verification Team Lead", "Legal Counsel", "Senior Support Manager"],
  },
  {
    id: "P003", name: "Legal / Compliance Escalation",
    trigger: "Legal / Compliance", severity: "critical",
    triggerCondition: "Court order or legal notice received", lastUpdated: "2025-04-10",
    owner: "Legal Counsel", slaMinutes: 30, timeSensitive: true,
    description: "Immediate protocol when a court order, legal notice, or compliance request is received.",
    steps: [
      { step: 1, condition: "Is the legal document authentic?", action: "Verify document with legal team immediately", timeLimit: "10 min", nextIfYes: 2, nextIfNo: "escalate" },
      { step: 2, condition: "Does it require immediate action?", action: "Assess urgency with legal counsel", timeLimit: "10 min", nextIfYes: 3, nextIfNo: 4 },
      { step: 3, condition: "Is action within our authority?", action: "Consult legal team for authorization", timeLimit: "10 min", nextIfYes: "resolve", nextIfNo: "escalate" },
      { step: 4, condition: "Schedule for next business day?", action: "Log and schedule follow-up", timeLimit: "5 min", nextIfYes: "resolve", nextIfNo: "escalate" },
    ],
    stakeholders: [
      { name: "Legal Team",    role: "Legal Counsel",       email: "legal@legacykeeper.in",   phone: "+91 98765 00006", responseTime: "15 min" },
      { name: "CEO Office",    role: "Executive Team",      email: "ceo@legacykeeper.in",     phone: "+91 98765 00007", responseTime: "30 min" },
      { name: "Compliance",    role: "Compliance Officer",  email: "compliance@legacykeeper.in",phone: "+91 98765 00008",responseTime: "20 min" },
    ],
    documents: [
      { name: "Original Legal Document", required: true,  description: "Scanned copy of the court order or legal notice" },
      { name: "Internal Incident Report",required: true,  description: "Completed incident report form" },
      { name: "Response Draft",          required: false, description: "Draft response prepared by legal team" },
    ],
    notificationTargets: ["Legal Counsel", "Compliance Officer", "CEO Office"],
  },
  {
    id: "P004", name: "Payment Dispute Protocol",
    trigger: "Payment Dispute", severity: "high",
    triggerCondition: "Chargeback or double charge reported", lastUpdated: "2025-04-18",
    owner: "Finance Team", slaMinutes: 120, timeSensitive: false,
    description: "Protocol for handling payment disputes, chargebacks, and double-charge complaints.",
    steps: [
      { step: 1, condition: "Is payment confirmed in Razorpay dashboard?", action: "Check Razorpay transaction logs", timeLimit: "10 min", nextIfYes: 2, nextIfNo: 3 },
      { step: 2, condition: "Is it a double charge?", action: "Verify transaction IDs for duplicates", timeLimit: "10 min", nextIfYes: "resolve", nextIfNo: 4 },
      { step: 3, condition: "Is payment pending?", action: "Check bank processing status", timeLimit: "15 min", nextIfYes: 4, nextIfNo: "escalate" },
      { step: 4, condition: "Initiate refund?", action: "Process refund via Razorpay dashboard", timeLimit: "30 min", nextIfYes: "resolve", nextIfNo: "escalate" },
    ],
    stakeholders: [
      { name: "Finance Team",  role: "Finance Manager",     email: "finance@legacykeeper.in", phone: "+91 98765 00009", responseTime: "30 min" },
      { name: "Razorpay POC",  role: "Payment Partner",     email: "support@razorpay.com",    phone: "1800-XXX-XXXX",   responseTime: "2 hrs" },
    ],
    documents: [
      { name: "Transaction Screenshot", required: true,  description: "Screenshot of Razorpay transaction details" },
      { name: "Bank Statement",         required: false, description: "User's bank statement showing deduction" },
      { name: "Refund Confirmation",    required: true,  description: "Razorpay refund confirmation email" },
    ],
    notificationTargets: ["Finance Manager", "Support Manager"],
  },
];

export type ProtocolSortKey = "name" | "lastUpdated";

export function EscalationProtocolsClient() {
  const [protocols] = useState<Protocol[]>(PROTOCOLS);
  const [sortKey, setSortKey] = useState<ProtocolSortKey>("lastUpdated");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterTrigger, setFilterTrigger] = useState("all");
  const [filterSeverity, setFilterSeverity] = useState("all");
  const [search, setSearch] = useState("");
  const [activeProtocol, setActiveProtocol] = useState<Protocol | null>(null);
  const [showNotify, setShowNotify] = useState(false);
  const [notifyProtocol, setNotifyProtocol] = useState<Protocol | null>(null);

  const filtered = useMemo(() => {
    let list = [...protocols];
    if (filterTrigger !== "all") list = list.filter(p => p.trigger === filterTrigger);
    if (filterSeverity !== "all") list = list.filter(p => p.severity === filterSeverity);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.trigger.toLowerCase().includes(q) || p.triggerCondition.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      const av = sortKey === "name" ? a.name : a.lastUpdated;
      const bv = sortKey === "name" ? b.name : b.lastUpdated;
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [protocols, filterTrigger, filterSeverity, search, sortKey, sortDir]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Escalation Protocols</h1>
        <p className="text-sm text-gray-500 mt-0.5">Step-by-step guidance for emergency situations</p>
      </div>

      <EmergencyTabs />
      <ProtocolStatsBar protocols={protocols} />

      <ProtocolFilters
        search={search} setSearch={setSearch}
        filterTrigger={filterTrigger} setFilterTrigger={setFilterTrigger}
        filterSeverity={filterSeverity} setFilterSeverity={setFilterSeverity}
        sortKey={sortKey} setSortKey={setSortKey}
        sortDir={sortDir} setSortDir={setSortDir}
        resultCount={filtered.length} totalCount={protocols.length}
      />

      <div className={`grid gap-6 ${activeProtocol ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"}`}>
        <ProtocolTable
          protocols={filtered}
          sortKey={sortKey} setSortKey={setSortKey}
          sortDir={sortDir} setSortDir={setSortDir}
          activeId={activeProtocol?.id ?? null}
          onView={setActiveProtocol}
          onNotify={p => { setNotifyProtocol(p); setShowNotify(true); }}
        />

        {activeProtocol && (
          <ProtocolDetailPanel
            protocol={activeProtocol}
            onClose={() => setActiveProtocol(null)}
            onNotify={() => { setNotifyProtocol(activeProtocol); setShowNotify(true); }}
          />
        )}
      </div>

      {showNotify && notifyProtocol && (
        <NotificationTool
          protocol={notifyProtocol}
          onClose={() => { setShowNotify(false); setNotifyProtocol(null); }}
        />
      )}
    </div>
  );
}
