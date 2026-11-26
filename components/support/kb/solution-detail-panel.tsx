"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, CheckCircle2, TrendingUp, User, Calendar, ArrowRight } from "lucide-react";
import type { Solution } from "./common-solutions-client";

interface Props {
  solution: Solution;
  allSolutions: Solution[];
  onClose: () => void;
  onMarkUsed: () => void;
}

const categoryConfig: Record<string, string> = {
  "Troubleshooting": "bg-amber-100 text-amber-700",
  "Billing":         "bg-green-100 text-green-700",
  "Account Setup":   "bg-blue-100 text-blue-700",
  "Emergency":       "bg-red-100 text-red-700",
  "Features":        "bg-purple-100 text-purple-700",
  "Onboarding":      "bg-teal-100 text-teal-700",
};

function effectivenessColor(e: number) {
  if (e >= 95) return "text-green-600 bg-green-50";
  if (e >= 85) return "text-amber-600 bg-amber-50";
  return "text-red-600 bg-red-50";
}

export function SolutionDetailPanel({ solution, allSolutions, onClose, onMarkUsed }: Props) {
  const related = allSolutions.filter(s => solution.relatedIds.includes(s.id));

  return (
    <div className="bg-white border rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-[#0f4c75]">{solution.id}</span>
            <Badge className={`text-xs border-0 ${categoryConfig[solution.category] ?? "bg-gray-100 text-gray-600"}`}>
              {solution.category}
            </Badge>
          </div>
          <p className="text-sm font-bold text-gray-900 mt-0.5">{solution.title}</p>
        </div>
        <div className="flex items-center gap-1">
          <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-green-600 border-green-200 hover:bg-green-50"
            onClick={onMarkUsed}>
            <CheckCircle2 className="h-3 w-3" /> Mark Used
          </Button>
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="p-4 space-y-5 max-h-[calc(100vh-20rem)] overflow-y-auto">
        {/* Meta */}
        <div className="grid grid-cols-3 gap-3">
          <div className={`rounded-xl p-3 text-center ${effectivenessColor(solution.effectiveness)}`}>
            <TrendingUp className="h-4 w-4 mx-auto mb-1" />
            <p className="text-lg font-bold">{solution.effectiveness}%</p>
            <p className="text-xs">Effectiveness</p>
          </div>
          <div className="rounded-xl p-3 text-center bg-blue-50 text-blue-600">
            <CheckCircle2 className="h-4 w-4 mx-auto mb-1" />
            <p className="text-lg font-bold">{solution.usageCount}</p>
            <p className="text-xs">Times Used</p>
          </div>
          <div className="rounded-xl p-3 text-center bg-gray-50 text-gray-600">
            <Calendar className="h-4 w-4 mx-auto mb-1" />
            <p className="text-sm font-bold">{new Date(solution.lastUsed).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
            <p className="text-xs">Last Used</p>
          </div>
        </div>

        {/* Problem */}
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Problem</p>
          <p className="text-sm text-gray-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">{solution.problem}</p>
        </div>

        {/* Steps */}
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Solution Steps</p>
          <ol className="space-y-2">
            {solution.steps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Notes */}
        {solution.notes && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
            <p className="text-xs font-bold text-blue-700 mb-1">💡 Agent Notes</p>
            <p className="text-sm text-gray-700 leading-relaxed">{solution.notes}</p>
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5">
          {solution.tags.map(tag => (
            <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full border">#{tag}</span>
          ))}
        </div>

        {/* Author */}
        <div className="flex items-center justify-between text-xs text-muted-foreground border-t pt-3">
          <span className="flex items-center gap-1"><User className="h-3 w-3" /> {solution.author}</span>
          <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Updated {new Date(solution.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Related Solutions</p>
            <div className="space-y-1.5">
              {related.map(r => (
                <div key={r.id} className="flex items-center gap-2 p-2 rounded-lg border bg-gray-50 hover:bg-gray-100 cursor-pointer">
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="font-mono text-xs text-[#0f4c75]">{r.id}</span>
                  <span className="text-xs font-medium text-gray-800">{r.title}</span>
                  <Badge className={`text-xs border-0 ml-auto ${categoryConfig[r.category] ?? "bg-gray-100 text-gray-600"}`}>{r.category}</Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
