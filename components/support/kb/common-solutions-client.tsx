"use client";

import { useState, useMemo } from "react";
import { KbTabs } from "./kb-tabs";
import { KbStatsBar } from "./kb-stats-bar";
import { SolutionFilters } from "./solution-filters";
import { SolutionTable } from "./solution-table";
import { SolutionDetailPanel } from "./solution-detail-panel";
import { AddSolutionModal } from "./add-solution-modal";

export type SolutionCategory =
  | "Troubleshooting" | "Billing" | "Account Setup"
  | "Emergency" | "Features" | "Onboarding";

export interface Solution {
  id: string;
  title: string;
  category: SolutionCategory;
  problem: string;
  steps: string[];
  notes: string;
  usageCount: number;
  effectiveness: number;   // 0–100
  lastUsed: string;
  tags: string[];
  relatedIds: string[];
  author: string;
  updatedAt: string;
}

export const SOLUTIONS: Solution[] = [
  {
    id: "CS001", title: "Password Reset Guide",
    category: "Troubleshooting", problem: "User cannot log in and needs to reset their password.",
    steps: [
      "Go to https://legacykeeper.in and click 'Forgot Password'",
      "Enter the registered email address and click 'Send Reset Link'",
      "Check inbox (and spam folder) for the reset email",
      "Click the link in the email — it expires in 30 minutes",
      "Set a new password (min 8 characters, 1 uppercase, 1 number)",
      "Log in with the new password",
    ],
    notes: "If email not received after 5 minutes, check spam. If still missing, use admin panel to trigger manual reset.",
    usageCount: 120, effectiveness: 95, lastUsed: "2025-04-28",
    tags: ["password", "login", "reset"], relatedIds: ["CS003", "CS009"],
    author: "Riya Kapoor", updatedAt: "2025-04-20",
  },
  {
    id: "CS002", title: "Add a Trustee",
    category: "Account Setup", problem: "User wants to add a trustee to their account.",
    steps: [
      "Log in and go to Dashboard → Trustees",
      "Click 'Add Trustee' button",
      "Enter the trustee's full name and email address",
      "Select the trustee's access level (Full / Limited)",
      "Click 'Send Invitation'",
      "Trustee receives an email — they must accept within 7 days",
      "Once accepted, trustee appears in the Trustees list",
    ],
    notes: "Trustee invitation expires after 7 days. Resend from the Trustees page if needed.",
    usageCount: 85, effectiveness: 90, lastUsed: "2025-04-27",
    tags: ["trustee", "invite", "setup"], relatedIds: ["CS004"],
    author: "Karan Mehta", updatedAt: "2025-04-18",
  },
  {
    id: "CS003", title: "Reset Two-Factor Authentication",
    category: "Troubleshooting", problem: "User lost access to their 2FA device and cannot log in.",
    steps: [
      "Verify user identity via email OTP or security questions",
      "In admin panel, navigate to the user's account",
      "Go to Security Settings → Disable 2FA",
      "Confirm the action with admin password",
      "Notify user that 2FA has been reset",
      "Advise user to re-enable 2FA after logging in",
    ],
    notes: "Always verify identity before resetting 2FA. Document the reason in the ticket.",
    usageCount: 67, effectiveness: 98, lastUsed: "2025-04-26",
    tags: ["2fa", "security", "login"], relatedIds: ["CS001"],
    author: "Amit Tiwari", updatedAt: "2025-04-15",
  },
  {
    id: "CS004", title: "Nominee Invitation Not Received",
    category: "Account Setup", problem: "Nominee did not receive the invitation email.",
    steps: [
      "Ask user to check nominee's spam/junk folder",
      "Verify the nominee's email address is correct in the account",
      "Go to Dashboard → Nominees → find the nominee",
      "Click 'Resend Invitation'",
      "If still not received, check if email domain is blocking our emails",
      "As last resort, provide nominee with direct onboarding link",
    ],
    notes: "Corporate email domains sometimes block automated emails. Suggest using personal email.",
    usageCount: 54, effectiveness: 88, lastUsed: "2025-04-27",
    tags: ["nominee", "email", "invite"], relatedIds: ["CS002"],
    author: "Riya Kapoor", updatedAt: "2025-04-12",
  },
  {
    id: "CS005", title: "Document Upload Failing",
    category: "Troubleshooting", problem: "User cannot upload documents — getting error or file rejected.",
    steps: [
      "Check file format — only PDF, JPG, PNG accepted",
      "Check file size — maximum 10MB per file",
      "If PDF, ensure it is not password-protected",
      "Try compressing the file using an online tool",
      "Clear browser cache and try again",
      "Try a different browser (Chrome recommended)",
      "If still failing, ask user to email the document directly",
    ],
    notes: "Most common cause is file size. Recommend using ilovepdf.com to compress.",
    usageCount: 98, effectiveness: 92, lastUsed: "2025-04-28",
    tags: ["upload", "document", "pdf", "error"], relatedIds: [],
    author: "Karan Mehta", updatedAt: "2025-04-22",
  },
  {
    id: "CS006", title: "Subscription Payment Failed",
    category: "Billing", problem: "User's payment failed during subscription checkout.",
    steps: [
      "Ask user to check if card has sufficient balance",
      "Verify card is enabled for online/international transactions",
      "Try a different payment method (UPI, Net Banking)",
      "Check Razorpay dashboard for error code",
      "If bank declined, advise user to contact their bank",
      "If Razorpay error, raise a support ticket with Razorpay",
      "Manually activate subscription if payment was deducted but not confirmed",
    ],
    notes: "Common error codes: PAYMENT_FAILED (insufficient funds), CARD_DECLINED (bank block), TIMEOUT (network issue).",
    usageCount: 76, effectiveness: 85, lastUsed: "2025-04-27",
    tags: ["payment", "billing", "razorpay", "subscription"], relatedIds: ["CS007"],
    author: "Amit Tiwari", updatedAt: "2025-04-19",
  },
  {
    id: "CS007", title: "Process Refund Request",
    category: "Billing", problem: "User requesting a refund for a payment.",
    steps: [
      "Verify the payment in Razorpay dashboard",
      "Check refund eligibility (within 30 days of payment)",
      "Get manager approval for refunds above ₹500",
      "Initiate refund from Razorpay dashboard → Payments → Refund",
      "Refund takes 5–7 business days to reflect",
      "Send confirmation email to user with refund reference",
      "Update ticket status to Resolved",
    ],
    notes: "Refunds above ₹1000 require Finance Manager approval. Always document reason.",
    usageCount: 42, effectiveness: 96, lastUsed: "2025-04-25",
    tags: ["refund", "billing", "payment"], relatedIds: ["CS006"],
    author: "Riya Kapoor", updatedAt: "2025-04-17",
  },
  {
    id: "CS008", title: "Extend Trial Period",
    category: "Billing", problem: "User requesting trial extension.",
    steps: [
      "Verify user is currently on trial plan",
      "Check if extension has been granted before (max 1 extension)",
      "Get approval from Support Manager for extensions > 7 days",
      "In admin panel, go to user account → Plan → Extend Trial",
      "Set new expiry date",
      "Send confirmation email to user",
    ],
    notes: "Standard extension is 7 days. Only one extension per user. Document reason in ticket.",
    usageCount: 38, effectiveness: 100, lastUsed: "2025-04-26",
    tags: ["trial", "extension", "billing"], relatedIds: [],
    author: "Karan Mehta", updatedAt: "2025-04-14",
  },
  {
    id: "CS009", title: "Account Locked / Suspended",
    category: "Troubleshooting", problem: "User account is locked or suspended and they cannot access it.",
    steps: [
      "Verify user identity via email and security questions",
      "Check reason for suspension in admin panel",
      "If locked due to failed login attempts, unlock from admin panel",
      "If suspended for policy violation, escalate to manager",
      "If billing issue, resolve payment first then unsuspend",
      "Notify user of account status and next steps",
    ],
    notes: "Never unsuspend accounts flagged for fraud without manager approval.",
    usageCount: 29, effectiveness: 91, lastUsed: "2025-04-24",
    tags: ["account", "locked", "suspended"], relatedIds: ["CS001", "CS003"],
    author: "Amit Tiwari", updatedAt: "2025-04-10",
  },
  {
    id: "CS010", title: "Emergency Access Verification",
    category: "Emergency", problem: "Nominee or family member requesting emergency access to a deceased user's account.",
    steps: [
      "Collect: Death certificate, Government ID of requestor, Proof of relationship",
      "Verify all documents are authentic and valid",
      "Check if requestor is listed as nominee in the account",
      "If nominee: approve access after document verification",
      "If not nominee: escalate to legal team",
      "Grant access to specific sections only (as per nominee permissions)",
      "Document all actions in the ticket",
    ],
    notes: "Follow the Emergency Access Protocol (P002). Never grant full access without legal clearance.",
    usageCount: 15, effectiveness: 97, lastUsed: "2025-04-28",
    tags: ["emergency", "access", "nominee", "death"], relatedIds: [],
    author: "Riya Kapoor", updatedAt: "2025-04-20",
  },
];

export type SolutionSortKey = "title" | "usageCount" | "effectiveness";

export function CommonSolutionsClient() {
  const [solutions, setSolutions] = useState<Solution[]>(SOLUTIONS);
  const [sortKey, setSortKey] = useState<SolutionSortKey>("usageCount");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterEffectiveness, setFilterEffectiveness] = useState("all");
  const [search, setSearch] = useState("");
  const [activeSolution, setActiveSolution] = useState<Solution | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const filtered = useMemo(() => {
    let list = [...solutions];
    if (filterCategory !== "all") list = list.filter(s => s.category === filterCategory);
    if (filterEffectiveness !== "all") {
      if (filterEffectiveness === "90+") list = list.filter(s => s.effectiveness >= 90);
      else if (filterEffectiveness === "80-89") list = list.filter(s => s.effectiveness >= 80 && s.effectiveness < 90);
      else list = list.filter(s => s.effectiveness < 80);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(s =>
        s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q) ||
        s.problem.toLowerCase().includes(q) || s.tags.some(t => t.includes(q))
      );
    }
    list.sort((a, b) => {
      const av = sortKey === "title" ? a.title : sortKey === "usageCount" ? a.usageCount : a.effectiveness;
      const bv = sortKey === "title" ? b.title : sortKey === "usageCount" ? b.usageCount : b.effectiveness;
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [solutions, filterCategory, filterEffectiveness, search, sortKey, sortDir]);

  const markUsed = (id: string) =>
    setSolutions(prev => prev.map(s => s.id === id
      ? { ...s, usageCount: s.usageCount + 1, lastUsed: new Date().toISOString().split("T")[0] }
      : s));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Knowledge Base</h1>
          <p className="text-sm text-gray-500 mt-0.5">Common solutions, templates, and feature guides</p>
        </div>
      </div>

      <KbTabs />
      <KbStatsBar solutions={solutions} />

      <SolutionFilters
        search={search} setSearch={setSearch}
        filterCategory={filterCategory} setFilterCategory={setFilterCategory}
        filterEffectiveness={filterEffectiveness} setFilterEffectiveness={setFilterEffectiveness}
        sortKey={sortKey} setSortKey={setSortKey}
        sortDir={sortDir} setSortDir={setSortDir}
        resultCount={filtered.length} totalCount={solutions.length}
        onAdd={() => setShowAdd(true)}
      />

      <div className={`grid gap-6 ${activeSolution ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"}`}>
        <SolutionTable
          solutions={filtered}
          sortKey={sortKey} setSortKey={setSortKey}
          sortDir={sortDir} setSortDir={setSortDir}
          activeId={activeSolution?.id ?? null}
          onView={setActiveSolution}
          onMarkUsed={markUsed}
        />
        {activeSolution && (
          <SolutionDetailPanel
            solution={activeSolution}
            allSolutions={solutions}
            onClose={() => setActiveSolution(null)}
            onMarkUsed={() => markUsed(activeSolution.id)}
          />
        )}
      </div>

      {showAdd && <AddSolutionModal onClose={() => setShowAdd(false)} onAdd={s => { setSolutions(prev => [s, ...prev]); setShowAdd(false); }} />}
    </div>
  );
}
