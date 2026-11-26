"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  X, Share2, ListChecks, AlertTriangle, Lightbulb,
  HelpCircle, ArrowRight, ChevronDown, ChevronUp, User, Calendar,
} from "lucide-react";
import type { FeatureGuide } from "./feature-guides-client";

interface Props {
  guide: FeatureGuide;
  allGuides: FeatureGuide[];
  onClose: () => void;
  onShare: () => void;
}

const categoryConfig: Record<string, string> = {
  "Troubleshooting": "bg-amber-100 text-amber-700",
  "Features":        "bg-blue-100 text-blue-700",
  "Account":         "bg-purple-100 text-purple-700",
  "Billing":         "bg-green-100 text-green-700",
  "Emergency":       "bg-red-100 text-red-700",
  "Onboarding":      "bg-teal-100 text-teal-700",
};

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border rounded-lg overflow-hidden">
      <button className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50 transition-colors"
        onClick={() => setOpen(o => !o)}>
        <span className="text-sm font-medium text-gray-900">{question}</span>
        {open ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
      </button>
      {open && (
        <div className="px-4 pb-3 text-sm text-gray-600 leading-relaxed border-t bg-gray-50">
          <p className="pt-3">{answer}</p>
        </div>
      )}
    </div>
  );
}

export function GuideDetailPanel({ guide, allGuides, onClose, onShare }: Props) {
  const related = allGuides.filter(g => guide.relatedGuideIds.includes(g.id));

  return (
    <div className="bg-white border rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-[#0f4c75]">{guide.id}</span>
            <Badge className={`text-xs border-0 ${categoryConfig[guide.category] ?? "bg-gray-100 text-gray-600"}`}>{guide.category}</Badge>
          </div>
          <p className="text-sm font-bold text-gray-900 mt-0.5">{guide.title}</p>
        </div>
        <div className="flex items-center gap-1">
          <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={onShare}>
            <Share2 className="h-3 w-3" /> Share
          </Button>
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="max-h-[calc(100vh-18rem)] overflow-y-auto">
        {/* Summary */}
        <div className="px-4 pt-4 pb-2">
          <p className="text-sm text-gray-600 leading-relaxed">{guide.summary}</p>
          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><User className="h-3 w-3" />{guide.author}</span>
            <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />Updated {new Date(guide.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
            <span className="flex items-center gap-1"><Share2 className="h-3 w-3" />{guide.usageCount} shares</span>
          </div>
        </div>

        <Tabs defaultValue="steps" className="px-4 pb-4">
          <TabsList className="grid w-full grid-cols-4 h-8 mb-4">
            <TabsTrigger value="steps" className="text-xs flex items-center gap-1">
              <ListChecks className="h-3 w-3" /> Steps ({guide.steps.length})
            </TabsTrigger>
            <TabsTrigger value="limits" className="text-xs flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" /> Limits
            </TabsTrigger>
            <TabsTrigger value="usecases" className="text-xs flex items-center gap-1">
              <Lightbulb className="h-3 w-3" /> Use Cases
            </TabsTrigger>
            <TabsTrigger value="faqs" className="text-xs flex items-center gap-1">
              <HelpCircle className="h-3 w-3" /> FAQs ({guide.faqs.length})
            </TabsTrigger>
          </TabsList>

          {/* Steps */}
          <TabsContent value="steps" className="space-y-3 mt-0">
            {guide.steps.map((step, idx) => (
              <div key={step.step} className="relative">
                <div className="flex items-start gap-3 p-3 rounded-xl border bg-gray-50">
                  <div className="w-7 h-7 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0 mt-0.5">
                    {step.step}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900 mb-1">{step.title}</p>
                    <p className="text-sm text-gray-600 leading-relaxed">{step.description}</p>
                    {step.tip && (
                      <div className="mt-2 flex items-start gap-1.5 bg-blue-50 border border-blue-200 rounded-lg px-2.5 py-1.5">
                        <Lightbulb className="h-3.5 w-3.5 text-blue-500 shrink-0 mt-0.5" />
                        <p className="text-xs text-blue-700">{step.tip}</p>
                      </div>
                    )}
                  </div>
                </div>
                {idx < guide.steps.length - 1 && (
                  <div className="flex justify-center my-1">
                    <ArrowRight className="h-3 w-3 text-gray-300 rotate-90" />
                  </div>
                )}
              </div>
            ))}
          </TabsContent>

          {/* Limitations */}
          <TabsContent value="limits" className="space-y-3 mt-0">
            {guide.limitations.map(lim => (
              <div key={lim.title} className="flex items-start gap-3 p-3 rounded-xl border bg-amber-50 border-amber-200">
                <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-amber-800">{lim.title}</p>
                  <p className="text-sm text-amber-700 mt-0.5 leading-relaxed">{lim.description}</p>
                </div>
              </div>
            ))}
          </TabsContent>

          {/* Use Cases */}
          <TabsContent value="usecases" className="space-y-3 mt-0">
            {guide.useCases.map(uc => (
              <div key={uc.title} className="p-3 rounded-xl border bg-white">
                <p className="text-sm font-semibold text-gray-900 mb-2">{uc.title}</p>
                <div className="space-y-1.5">
                  <div className="flex items-start gap-2">
                    <span className="text-xs font-semibold text-blue-600 shrink-0 mt-0.5">Scenario:</span>
                    <p className="text-xs text-gray-600">{uc.scenario}</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-xs font-semibold text-green-600 shrink-0 mt-0.5">Outcome:</span>
                    <p className="text-xs text-gray-600">{uc.outcome}</p>
                  </div>
                </div>
              </div>
            ))}
          </TabsContent>

          {/* FAQs */}
          <TabsContent value="faqs" className="space-y-2 mt-0">
            {guide.faqs.map(faq => (
              <FAQItem key={faq.question} question={faq.question} answer={faq.answer} />
            ))}
          </TabsContent>
        </Tabs>

        {/* Related guides */}
        {related.length > 0 && (
          <div className="px-4 pb-4">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Related Guides</p>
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
