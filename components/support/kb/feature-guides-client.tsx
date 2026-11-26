"use client";

import { useState, useMemo } from "react";
import { KbTabs } from "./kb-tabs";
import { GuideStatsBar } from "./guide-stats-bar";
import { GuideFilters } from "./guide-filters";
import { GuideTable } from "./guide-table";
import { GuideDetailPanel } from "./guide-detail-panel";

export type GuideCategory = "Troubleshooting" | "Features" | "Account" | "Billing" | "Emergency" | "Onboarding";

export interface GuideFAQ { question: string; answer: string; }
export interface GuideStep { step: number; title: string; description: string; tip?: string; }
export interface GuideLimitation { title: string; description: string; }
export interface GuideUseCase { title: string; scenario: string; outcome: string; }

export interface FeatureGuide {
  id: string;
  title: string;
  category: GuideCategory;
  summary: string;
  usageCount: number;
  lastShared: string;
  tags: string[];
  author: string;
  updatedAt: string;
  steps: GuideStep[];
  limitations: GuideLimitation[];
  useCases: GuideUseCase[];
  faqs: GuideFAQ[];
  relatedGuideIds: string[];
}

export const GUIDES: FeatureGuide[] = [
  {
    id: "FG001", title: "Upload Documents Guide",
    category: "Troubleshooting", summary: "How to upload, manage, and troubleshoot document uploads in Legacy Keeper.",
    usageCount: 110, lastShared: "2025-04-28", tags: ["upload", "documents", "pdf", "troubleshoot"],
    author: "Karan Mehta", updatedAt: "2025-04-22",
    steps: [
      { step: 1, title: "Navigate to Documents", description: "Go to Dashboard → Documents Store from the left sidebar.", tip: "You can also use the quick-add button on the main dashboard." },
      { step: 2, title: "Click Upload Document", description: "Click the 'Upload Document' button in the top-right corner of the Documents page." },
      { step: 3, title: "Select Your File", description: "Choose a file from your device. Supported formats: PDF, JPG, PNG. Maximum size: 10MB.", tip: "Use ilovepdf.com to compress large PDFs before uploading." },
      { step: 4, title: "Add Document Details", description: "Enter the document name, category (e.g., Insurance, Will, Property), and any notes." },
      { step: 5, title: "Save the Document", description: "Click 'Save' to upload. The document will appear in your Documents list within seconds." },
    ],
    limitations: [
      { title: "File Size Limit", description: "Maximum 10MB per file. Compress large files before uploading." },
      { title: "Supported Formats", description: "Only PDF, JPG, and PNG are accepted. DOCX and other formats are not supported." },
      { title: "Password-Protected PDFs", description: "Password-protected PDFs cannot be uploaded. Remove the password first." },
    ],
    useCases: [
      { title: "Insurance Policy Upload", scenario: "User wants to store their life insurance policy document.", outcome: "Document stored securely, accessible to nominees in emergencies." },
      { title: "Property Documents", scenario: "User uploads property deed and registration documents.", outcome: "Family can access property documents without searching physical files." },
    ],
    faqs: [
      { question: "Why is my upload failing?", answer: "Check file size (max 10MB), format (PDF/JPG/PNG only), and ensure the PDF is not password-protected. Try a different browser if the issue persists." },
      { question: "Can I upload multiple files at once?", answer: "Currently, files must be uploaded one at a time. Bulk upload is on our roadmap." },
      { question: "How do I delete a document?", answer: "Go to Documents → click the three-dot menu on the document → select Delete. This action is permanent." },
    ],
    relatedGuideIds: ["FG003"],
  },
  {
    id: "FG002", title: "Subscription Management",
    category: "Features", summary: "How to manage your Legacy Keeper subscription, upgrade plans, and handle billing.",
    usageCount: 75, lastShared: "2025-04-27", tags: ["subscription", "billing", "plan", "upgrade"],
    author: "Riya Kapoor", updatedAt: "2025-04-18",
    steps: [
      { step: 1, title: "Go to Settings", description: "Navigate to Dashboard → Settings → Subscription." },
      { step: 2, title: "View Current Plan", description: "See your current plan, renewal date, and payment method." },
      { step: 3, title: "Upgrade or Change Plan", description: "Click 'Change Plan' to see available options. Select your desired plan." },
      { step: 4, title: "Complete Payment", description: "Enter payment details via Razorpay. Supports UPI, Credit/Debit Cards, and Net Banking.", tip: "UPI payments are instant. Card payments may take a few seconds." },
      { step: 5, title: "Confirmation", description: "You'll receive a confirmation email with your invoice. Your plan activates immediately." },
    ],
    limitations: [
      { title: "No Partial Refunds", description: "Subscription fees are non-refundable after 30 days of purchase." },
      { title: "Single Active Plan", description: "Only one plan can be active at a time. Upgrading replaces the current plan." },
    ],
    useCases: [
      { title: "Trial to Paid Upgrade", scenario: "User's trial is expiring and they want to continue.", outcome: "User subscribes for ₹1,000/year and retains all their data." },
    ],
    faqs: [
      { question: "Can I get a refund?", answer: "Refunds are available within 30 days of purchase. Contact support with your payment ID." },
      { question: "What happens when my subscription expires?", answer: "Your data is retained for 30 days after expiry. After that, the account may be deactivated." },
      { question: "Can I cancel anytime?", answer: "Yes. Go to Settings → Subscription → Cancel. Your access continues until the end of the billing period." },
    ],
    relatedGuideIds: ["FG005"],
  },
  {
    id: "FG003", title: "Nominee Setup Guide",
    category: "Features", summary: "How to add, manage, and configure nominees and their access permissions.",
    usageCount: 92, lastShared: "2025-04-28", tags: ["nominee", "setup", "permissions", "invite"],
    author: "Amit Tiwari", updatedAt: "2025-04-20",
    steps: [
      { step: 1, title: "Go to Nominees", description: "Navigate to Dashboard → Nominees from the sidebar." },
      { step: 2, title: "Add a Nominee", description: "Click 'Add Nominee' and enter their name and email address." },
      { step: 3, title: "Set Permissions", description: "Choose what sections the nominee can access: Finance, Family, Financial Planning, or All.", tip: "Be specific about permissions to protect sensitive information." },
      { step: 4, title: "Send Invitation", description: "Click 'Send Invitation'. The nominee receives an email with an acceptance link." },
      { step: 5, title: "Nominee Accepts", description: "The nominee clicks the link, creates an account (if new), and accepts the nomination." },
      { step: 6, title: "Confirmation", description: "Once accepted, the nominee appears as 'Active' in your Nominees list." },
    ],
    limitations: [
      { title: "Invitation Expiry", description: "Invitations expire after 7 days. Resend from the Nominees page if needed." },
      { title: "Maximum Nominees", description: "Basic plan allows up to 3 nominees. Paid plan allows unlimited nominees." },
      { title: "Email Requirement", description: "Nominees must have a valid email address to receive the invitation." },
    ],
    useCases: [
      { title: "Spouse as Primary Nominee", scenario: "User adds spouse as nominee with full access.", outcome: "Spouse can access all documents and accounts in case of emergency." },
      { title: "Children with Limited Access", scenario: "User adds adult children with access to financial documents only.", outcome: "Children can access financial records but not personal health records." },
    ],
    faqs: [
      { question: "What can a nominee see?", answer: "Nominees can only see sections you've granted them access to. They cannot modify any data." },
      { question: "Can I remove a nominee?", answer: "Yes. Go to Nominees → click the three-dot menu → Remove Nominee. This revokes their access immediately." },
      { question: "What if the nominee's email changes?", answer: "Remove the old nominee and add them again with the new email address." },
    ],
    relatedGuideIds: ["FG001", "FG004"],
  },
  {
    id: "FG004", title: "Trustee Management Guide",
    category: "Account", summary: "How to add trustees, manage their roles, and handle trustee requests.",
    usageCount: 58, lastShared: "2025-04-26", tags: ["trustee", "management", "roles", "access"],
    author: "Riya Kapoor", updatedAt: "2025-04-15",
    steps: [
      { step: 1, title: "Go to Trustees", description: "Navigate to Dashboard → Trustees." },
      { step: 2, title: "Add a Trustee", description: "Click 'Add Trustee', enter their name and email." },
      { step: 3, title: "Set Trustee Role", description: "Choose Full Trustee (can approve emergency access) or Limited Trustee (view only)." },
      { step: 4, title: "Send Invitation", description: "Trustee receives an email invitation. They must accept within 7 days." },
      { step: 5, title: "Trustee Onboarding", description: "Trustee creates their account and completes the onboarding process." },
    ],
    limitations: [
      { title: "Trustee Limit", description: "Maximum 2 trustees on Basic plan, unlimited on Paid plan." },
      { title: "Trustee Cannot Edit", description: "Trustees can view and approve requests but cannot modify the account holder's data." },
    ],
    useCases: [
      { title: "Family Lawyer as Trustee", scenario: "User adds their family lawyer as a trustee for legal oversight.", outcome: "Lawyer can verify and approve emergency access requests." },
    ],
    faqs: [
      { question: "What's the difference between a trustee and a nominee?", answer: "Nominees receive access to your data in emergencies. Trustees verify and approve those emergency access requests." },
      { question: "Can a trustee see my documents?", answer: "Trustees can see document names and categories but not the actual document contents unless you grant explicit access." },
    ],
    relatedGuideIds: ["FG003"],
  },
  {
    id: "FG005", title: "Emergency Access Protocol Guide",
    category: "Emergency", summary: "How emergency access works, what nominees need to do, and how trustees verify requests.",
    usageCount: 45, lastShared: "2025-04-25", tags: ["emergency", "access", "protocol", "nominee", "trustee"],
    author: "Amit Tiwari", updatedAt: "2025-04-20",
    steps: [
      { step: 1, title: "Nominee Initiates Request", description: "Nominee goes to legacykeeper.in/emergency and submits an access request." },
      { step: 2, title: "Upload Required Documents", description: "Nominee uploads: Death Certificate, Government ID, Proof of Relationship.", tip: "All documents must be clear, valid, and not expired." },
      { step: 3, title: "Trustee Verification", description: "Trustees receive a notification and review the request and documents." },
      { step: 4, title: "Support Team Review", description: "Our support team verifies document authenticity within 2–4 hours." },
      { step: 5, title: "Access Granted", description: "If approved, nominee receives an email with login credentials for limited access." },
    ],
    limitations: [
      { title: "Processing Time", description: "Emergency access takes 2–4 hours for verification. Urgent cases can be escalated." },
      { title: "Limited Access Scope", description: "Nominees only access sections they were granted permission for, not the entire account." },
      { title: "Document Authenticity", description: "All documents must be authentic. Fraudulent documents result in permanent account suspension." },
    ],
    useCases: [
      { title: "Spouse Accessing After Death", scenario: "Spouse needs to access insurance and financial documents after account holder's death.", outcome: "After verification, spouse gets access to financial and insurance sections." },
    ],
    faqs: [
      { question: "How long does emergency access take?", answer: "Standard processing is 2–4 hours. Urgent cases with complete documents can be processed in 30–60 minutes." },
      { question: "What if the trustee is unavailable?", answer: "Our support team can process the request directly if trustees are unreachable for 24+ hours." },
      { question: "Can emergency access be revoked?", answer: "Yes. Emergency access is time-limited (default 30 days) and can be revoked by the support team." },
    ],
    relatedGuideIds: ["FG003", "FG004"],
  },
];

export type GuideSortKey = "title" | "usageCount";

export function FeatureGuidesClient() {
  const [guides, setGuides] = useState<FeatureGuide[]>(GUIDES);
  const [sortKey, setSortKey] = useState<GuideSortKey>("usageCount");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterCategory, setFilterCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [activeGuide, setActiveGuide] = useState<FeatureGuide | null>(null);

  const filtered = useMemo(() => {
    let list = [...guides];
    if (filterCategory !== "all") list = list.filter(g => g.category === filterCategory);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(g => g.title.toLowerCase().includes(q) || g.summary.toLowerCase().includes(q) || g.tags.some(t => t.includes(q)));
    }
    list.sort((a, b) => {
      const av = sortKey === "title" ? a.title : a.usageCount;
      const bv = sortKey === "title" ? b.title : b.usageCount;
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [guides, filterCategory, search, sortKey, sortDir]);

  const markShared = (id: string) =>
    setGuides(prev => prev.map(g => g.id === id ? { ...g, usageCount: g.usageCount + 1, lastShared: new Date().toISOString().split("T")[0] } : g));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Feature Guides</h1>
        <p className="text-sm text-gray-500 mt-0.5">Detailed documentation with troubleshooting tips and FAQs</p>
      </div>

      <KbTabs />
      <GuideStatsBar guides={guides} />

      <GuideFilters
        search={search} setSearch={setSearch}
        filterCategory={filterCategory} setFilterCategory={setFilterCategory}
        sortKey={sortKey} setSortKey={setSortKey}
        sortDir={sortDir} setSortDir={setSortDir}
        resultCount={filtered.length} totalCount={guides.length}
      />

      <div className={`grid gap-6 ${activeGuide ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"}`}>
        <GuideTable
          guides={filtered}
          sortKey={sortKey} setSortKey={setSortKey}
          sortDir={sortDir} setSortDir={setSortDir}
          activeId={activeGuide?.id ?? null}
          onView={setActiveGuide}
          onShare={markShared}
        />
        {activeGuide && (
          <GuideDetailPanel
            guide={activeGuide}
            allGuides={guides}
            onClose={() => setActiveGuide(null)}
            onShare={() => markShared(activeGuide.id)}
          />
        )}
      </div>
    </div>
  );
}
