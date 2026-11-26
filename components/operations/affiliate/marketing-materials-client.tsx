"use client";

import { useState, useMemo } from "react";
import { AffiliateTabs } from "./affiliate-tabs";
import { MaterialsStatsBar } from "./materials-stats-bar";
import { MaterialsFilters } from "./materials-filters";
import { MaterialsGrid } from "./materials-grid";
import { ApprovalQueue } from "./approval-queue";
import { MaterialsAnalytics } from "./materials-analytics";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Library, ClipboardCheck, BarChart2 } from "lucide-react";

export type MaterialType = "Banner" | "Email Template" | "Social Post" | "Video" | "Brochure" | "Landing Page";
export type MaterialStatus = "Approved" | "Pending Review" | "Rejected" | "Draft";

export interface Material {
  id: string; title: string; type: MaterialType; status: MaterialStatus;
  description: string; format: string; dimensions?: string;
  downloads: number; shares: number; conversionRate: number;
  createdBy: string; createdDate: string; approvedDate?: string;
  approvedBy?: string; tags: string[]; previewColor: string;
  fileSize: string; usageCount: number;
}

export const MATERIALS: Material[] = [
  { id: "m01", title: "Legacy Keeper Banner 728x90",  type: "Banner",         status: "Approved",      description: "Standard leaderboard banner for websites and blogs",                format: "PNG",  dimensions: "728×90",   downloads: 142, shares: 38, conversionRate: 3.2, createdBy: "Design Team", createdDate: "2025-03-01", approvedDate: "2025-03-03", approvedBy: "Ops Manager", tags: ["banner", "web", "leaderboard"],  previewColor: "#6366f1", fileSize: "245 KB", usageCount: 89 },
  { id: "m02", title: "Legacy Keeper Banner 300x250",  type: "Banner",         status: "Approved",      description: "Medium rectangle banner — highest CTR format",                      format: "PNG",  dimensions: "300×250",  downloads: 198, shares: 52, conversionRate: 4.1, createdBy: "Design Team", createdDate: "2025-03-01", approvedDate: "2025-03-03", approvedBy: "Ops Manager", tags: ["banner", "web", "rectangle"],    previewColor: "#0a2642", fileSize: "180 KB", usageCount: 124 },
  { id: "m03", title: "Welcome Email Template",        type: "Email Template", status: "Approved",      description: "Onboarding email for new users referred by affiliates",               format: "HTML", dimensions: undefined,  downloads: 87,  shares: 24, conversionRate: 8.5, createdBy: "Content Team",createdDate: "2025-02-15", approvedDate: "2025-02-18", approvedBy: "Ops Manager", tags: ["email", "onboarding", "welcome"], previewColor: "#22c55e", fileSize: "12 KB",  usageCount: 67 },
  { id: "m04", title: "Trial Expiry Email",            type: "Email Template", status: "Approved",      description: "Conversion email sent to trial users nearing expiry",                 format: "HTML", dimensions: undefined,  downloads: 112, shares: 31, conversionRate: 12.4,createdBy: "Content Team",createdDate: "2025-03-10", approvedDate: "2025-03-12", approvedBy: "Ops Manager", tags: ["email", "trial", "conversion"],  previewColor: "#f59e0b", fileSize: "14 KB",  usageCount: 98 },
  { id: "m05", title: "Instagram Story Template",      type: "Social Post",    status: "Approved",      description: "Vertical story format for Instagram and WhatsApp Status",             format: "PNG",  dimensions: "1080×1920",downloads: 76,  shares: 45, conversionRate: 2.8, createdBy: "Design Team", createdDate: "2025-03-15", approvedDate: "2025-03-17", approvedBy: "Ops Manager", tags: ["social", "instagram", "story"],  previewColor: "#ec4899", fileSize: "320 KB", usageCount: 55 },
  { id: "m06", title: "Facebook Post Template",        type: "Social Post",    status: "Approved",      description: "Square post format optimised for Facebook and LinkedIn",              format: "PNG",  dimensions: "1080×1080",downloads: 94,  shares: 38, conversionRate: 3.5, createdBy: "Design Team", createdDate: "2025-03-15", approvedDate: "2025-03-17", approvedBy: "Ops Manager", tags: ["social", "facebook", "square"],  previewColor: "#3b82f6", fileSize: "280 KB", usageCount: 72 },
  { id: "m07", title: "Product Explainer Video 60s",   type: "Video",          status: "Approved",      description: "60-second explainer video covering key Legacy Keeper features",        format: "MP4",  dimensions: "1920×1080",downloads: 34,  shares: 18, conversionRate: 6.2, createdBy: "Video Team",  createdDate: "2025-02-20", approvedDate: "2025-02-25", approvedBy: "Ops Manager", tags: ["video", "explainer", "features"], previewColor: "#8b5cf6", fileSize: "48 MB",  usageCount: 28 },
  { id: "m08", title: "Affiliate Brochure PDF",        type: "Brochure",       status: "Approved",      description: "Printable brochure with product overview and affiliate benefits",      format: "PDF",  dimensions: "A4",       downloads: 58,  shares: 22, conversionRate: 5.1, createdBy: "Content Team",createdDate: "2025-03-05", approvedDate: "2025-03-08", approvedBy: "Ops Manager", tags: ["brochure", "print", "pdf"],      previewColor: "#14b8a6", fileSize: "2.4 MB", usageCount: 41 },
  { id: "m09", title: "Custom Landing Page — Priya",   type: "Landing Page",   status: "Pending Review",description: "Custom landing page requested by affiliate Priya Sharma",             format: "HTML", dimensions: undefined,  downloads: 0,   shares: 0,  conversionRate: 0,   createdBy: "Priya Sharma",createdDate: "2025-04-25", approvedDate: undefined,   approvedBy: undefined,     tags: ["landing-page", "custom"],        previewColor: "#f97316", fileSize: "8 KB",   usageCount: 0 },
  { id: "m10", title: "WhatsApp Message Template",     type: "Social Post",    status: "Pending Review",description: "WhatsApp broadcast message template for affiliate outreach",           format: "TXT",  dimensions: undefined,  downloads: 0,   shares: 0,  conversionRate: 0,   createdBy: "Rahul Verma", createdDate: "2025-04-26", approvedDate: undefined,   approvedBy: undefined,     tags: ["whatsapp", "message", "social"], previewColor: "#22c55e", fileSize: "1 KB",   usageCount: 0 },
  { id: "m11", title: "Rejected Banner — Unofficial",  type: "Banner",         status: "Rejected",      description: "Rejected — used unofficial branding and incorrect pricing",           format: "PNG",  dimensions: "300×250",  downloads: 0,   shares: 0,  conversionRate: 0,   createdBy: "Aditya Joshi",createdDate: "2025-04-20", approvedDate: undefined,   approvedBy: "Ops Manager", tags: ["banner", "rejected"],            previewColor: "#ef4444", fileSize: "190 KB", usageCount: 0 },
];

export function MarketingMaterialsClient() {
  const [activeTab, setActiveTab] = useState("library");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Affiliate Program</h1>
        <p className="text-sm text-gray-500 mt-0.5">Marketing materials library, approval workflows, and performance analytics</p>
      </div>

      <AffiliateTabs />
      <MaterialsStatsBar materials={MATERIALS} />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="library" className="flex items-center gap-1.5 text-xs">
            <Library className="h-3.5 w-3.5" /> Materials Library
          </TabsTrigger>
          <TabsTrigger value="approvals" className="flex items-center gap-1.5 text-xs">
            <ClipboardCheck className="h-3.5 w-3.5" />
            Approval Queue
            {MATERIALS.filter(m => m.status === "Pending Review").length > 0 && (
              <span className="ml-1 bg-amber-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                {MATERIALS.filter(m => m.status === "Pending Review").length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-1.5 text-xs">
            <BarChart2 className="h-3.5 w-3.5" /> Performance Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="library">
          <MaterialsGrid materials={MATERIALS} />
        </TabsContent>
        <TabsContent value="approvals">
          <ApprovalQueue materials={MATERIALS.filter(m => m.status === "Pending Review" || m.status === "Rejected")} />
        </TabsContent>
        <TabsContent value="analytics">
          <MaterialsAnalytics materials={MATERIALS} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
