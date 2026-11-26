"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronUp, ChevronDown, Eye, Share2, HelpCircle, ListChecks } from "lucide-react";
import type { FeatureGuide, GuideSortKey } from "./feature-guides-client";

interface Props {
  guides: FeatureGuide[];
  sortKey: GuideSortKey; setSortKey: (v: GuideSortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  activeId: string | null;
  onView: (g: FeatureGuide) => void;
  onShare: (id: string) => void;
}

const categoryConfig: Record<string, string> = {
  "Troubleshooting": "bg-amber-100 text-amber-700",
  "Features":        "bg-blue-100 text-blue-700",
  "Account":         "bg-purple-100 text-purple-700",
  "Billing":         "bg-green-100 text-green-700",
  "Emergency":       "bg-red-100 text-red-700",
  "Onboarding":      "bg-teal-100 text-teal-700",
};

export function GuideTable({ guides, sortKey, setSortKey, sortDir, setSortDir, activeId, onView, onShare }: Props) {
  const SortBtn = ({ col, label }: { col: GuideSortKey; label: string }) => (
    <button onClick={() => { if (sortKey === col) setSortDir(d => d === "asc" ? "desc" : "asc"); else { setSortKey(col); setSortDir("desc"); } }}
      className="flex items-center gap-1 hover:text-gray-900 transition-colors">
      {label}
      {sortKey === col ? sortDir === "desc" ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3 opacity-30" />}
    </button>
  );

  if (guides.length === 0) {
    return <div className="bg-white border rounded-xl px-4 py-16 text-center text-gray-400">No guides match your filters.</div>;
  }

  return (
    <div className="bg-white border rounded-xl overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
            <th className="px-4 py-3 text-left font-semibold">Guide ID</th>
            <th className="px-4 py-3 text-left font-semibold"><SortBtn col="title" label="Title" /></th>
            <th className="px-4 py-3 text-left font-semibold">Category</th>
            <th className="px-4 py-3 text-left font-semibold">Steps / FAQs</th>
            <th className="px-4 py-3 text-left font-semibold"><SortBtn col="usageCount" label="Usage" /></th>
            <th className="px-4 py-3 text-left font-semibold">Last Shared</th>
            <th className="px-4 py-3 text-left font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {guides.map(g => {
            const isActive = activeId === g.id;
            return (
              <tr key={g.id} className={`hover:bg-gray-50 transition-colors cursor-pointer ${isActive ? "bg-blue-50" : ""}`}
                onClick={() => onView(g)}>
                <td className="px-4 py-3">
                  <span className="font-mono text-xs font-semibold text-[#0f4c75]">{g.id}</span>
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm font-semibold text-gray-900">{g.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{g.summary}</p>
                  <div className="flex flex-wrap gap-1 mt-0.5">
                    {g.tags.slice(0, 2).map(tag => (
                      <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">#{tag}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge className={`text-xs border-0 ${categoryConfig[g.category] ?? "bg-gray-100 text-gray-600"}`}>{g.category}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <ListChecks className="h-3 w-3" /> {g.steps.length} steps
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <HelpCircle className="h-3 w-3" /> {g.faqs.length} FAQs
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-gray-900">{g.usageCount}</span>
                    <div className="w-14 bg-gray-100 rounded-full h-1.5">
                      <div className="h-1.5 rounded-full bg-[#0f4c75]/40"
                        style={{ width: `${Math.min(100, (g.usageCount / 120) * 100)}%` }} />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {new Date(g.lastShared).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </td>
                <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                  <div className="flex items-center gap-1">
                    <Button size="sm" className="h-7 text-xs bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-1" onClick={() => onView(g)}>
                      <Eye className="h-3 w-3" /> View
                    </Button>
                    <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => onShare(g.id)}>
                      <Share2 className="h-3 w-3" /> Share
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground">
        {guides.length} guide{guides.length !== 1 ? "s" : ""} · Click a row to view full documentation
      </div>
    </div>
  );
}
