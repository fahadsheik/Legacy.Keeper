"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronUp, ChevronDown, Eye, CheckCircle2, TrendingUp } from "lucide-react";
import type { Solution, SolutionSortKey } from "./common-solutions-client";

interface Props {
  solutions: Solution[];
  sortKey: SolutionSortKey; setSortKey: (v: SolutionSortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  activeId: string | null;
  onView: (s: Solution) => void;
  onMarkUsed: (id: string) => void;
}

const categoryConfig: Record<string, { badge: string }> = {
  "Troubleshooting": { badge: "bg-amber-100 text-amber-700" },
  "Billing":         { badge: "bg-green-100 text-green-700" },
  "Account Setup":   { badge: "bg-blue-100 text-blue-700" },
  "Emergency":       { badge: "bg-red-100 text-red-700" },
  "Features":        { badge: "bg-purple-100 text-purple-700" },
  "Onboarding":      { badge: "bg-teal-100 text-teal-700" },
};

function effectivenessColor(e: number) {
  if (e >= 95) return "text-green-600";
  if (e >= 85) return "text-amber-600";
  return "text-red-600";
}

export function SolutionTable({ solutions, sortKey, setSortKey, sortDir, setSortDir, activeId, onView, onMarkUsed }: Props) {
  const SortBtn = ({ col, label }: { col: SolutionSortKey; label: string }) => (
    <button onClick={() => { if (sortKey === col) setSortDir(d => d === "asc" ? "desc" : "asc"); else { setSortKey(col); setSortDir("desc"); } }}
      className="flex items-center gap-1 hover:text-gray-900 transition-colors">
      {label}
      {sortKey === col ? sortDir === "desc" ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3 opacity-30" />}
    </button>
  );

  if (solutions.length === 0) {
    return <div className="bg-white border rounded-xl px-4 py-16 text-center text-gray-400">No solutions match your filters.</div>;
  }

  return (
    <div className="bg-white border rounded-xl overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
            <th className="px-4 py-3 text-left font-semibold">Solution ID</th>
            <th className="px-4 py-3 text-left font-semibold"><SortBtn col="title" label="Title" /></th>
            <th className="px-4 py-3 text-left font-semibold">Category</th>
            <th className="px-4 py-3 text-left font-semibold"><SortBtn col="usageCount" label="Usage" /></th>
            <th className="px-4 py-3 text-left font-semibold"><SortBtn col="effectiveness" label="Effectiveness" /></th>
            <th className="px-4 py-3 text-left font-semibold">Last Used</th>
            <th className="px-4 py-3 text-left font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {solutions.map(s => {
            const cCfg = categoryConfig[s.category] ?? { badge: "bg-gray-100 text-gray-600" };
            const isActive = activeId === s.id;
            return (
              <tr key={s.id} className={`hover:bg-gray-50 transition-colors cursor-pointer ${isActive ? "bg-blue-50" : ""}`}
                onClick={() => onView(s)}>
                <td className="px-4 py-3">
                  <span className="font-mono text-xs font-semibold text-[#0f4c75]">{s.id}</span>
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm font-semibold text-gray-900">{s.title}</p>
                  <div className="flex flex-wrap gap-1 mt-0.5">
                    {s.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">#{tag}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge className={`text-xs border-0 ${cCfg.badge}`}>{s.category}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-gray-900">{s.usageCount}</span>
                    <div className="w-14 bg-gray-100 rounded-full h-1.5">
                      <div className="h-1.5 rounded-full bg-[#0f4c75]/40"
                        style={{ width: `${Math.min(100, (s.usageCount / 130) * 100)}%` }} />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <TrendingUp className={`h-3.5 w-3.5 ${effectivenessColor(s.effectiveness)}`} />
                    <span className={`text-sm font-bold ${effectivenessColor(s.effectiveness)}`}>{s.effectiveness}%</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {new Date(s.lastUsed).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </td>
                <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                  <div className="flex items-center gap-1">
                    <Button size="sm" className="h-7 text-xs bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-1" onClick={() => onView(s)}>
                      <Eye className="h-3 w-3" /> View
                    </Button>
                    <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-green-600 border-green-200 hover:bg-green-50"
                      onClick={() => onMarkUsed(s.id)}>
                      <CheckCircle2 className="h-3 w-3" /> Used
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground">
        {solutions.length} solution{solutions.length !== 1 ? "s" : ""} · Click a row to view full steps
      </div>
    </div>
  );
}
