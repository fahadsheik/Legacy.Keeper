"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, XCircle, Clock, MessageSquare, AlertTriangle } from "lucide-react";
import type { Material } from "./marketing-materials-client";

interface Props { materials: Material[]; }

export function ApprovalQueue({ materials }: Props) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [actioned, setActioned] = useState<Record<string, "approved" | "rejected">>({});

  const pending  = materials.filter(m => m.status === "Pending Review");
  const rejected = materials.filter(m => m.status === "Rejected");

  const handleAction = (id: string, action: "approved" | "rejected") => {
    setActioned(prev => ({ ...prev, [id]: action }));
  };

  const Section = ({ title, items, color }: { title: string; items: Material[]; color: string }) => (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${color}`} />
        <p className="text-sm font-semibold text-gray-800">{title} ({items.length})</p>
      </div>
      {items.length === 0 ? (
        <div className="bg-white border rounded-xl py-8 text-center text-gray-400 text-sm">No items in this section.</div>
      ) : items.map(m => {
        const done = actioned[m.id];
        return (
          <div key={m.id} className={`bg-white border rounded-xl overflow-hidden ${done === "approved" ? "opacity-60" : ""}`}>
            <div className="h-1.5" style={{ backgroundColor: m.previewColor }} />
            <div className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-gray-900">{m.title}</p>
                    <Badge variant="outline" className="text-xs">{m.type}</Badge>
                    {done && (
                      <Badge className={`text-xs border-0 ${done === "approved" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                        {done === "approved" ? "✓ Approved" : "✗ Rejected"}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{m.description}</p>
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                    <span>Submitted by: <strong>{m.createdBy}</strong></span>
                    <span>Date: {new Date(m.createdDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                    <span>{m.format} · {m.fileSize}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {m.tags.map(tag => (
                      <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">#{tag}</span>
                    ))}
                  </div>
                </div>
              </div>

              {m.status === "Rejected" && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-2.5">
                  <AlertTriangle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-red-700">Rejection Reason</p>
                    <p className="text-xs text-red-600 mt-0.5">{m.description}</p>
                  </div>
                </div>
              )}

              {!done && m.status === "Pending Review" && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Review notes (optional)</span>
                  </div>
                  <Textarea
                    placeholder="Add feedback or reason for rejection…"
                    rows={2} className="text-xs"
                    value={notes[m.id] || ""}
                    onChange={e => setNotes(prev => ({ ...prev, [m.id]: e.target.value }))}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1 h-8 text-xs gap-1.5 bg-green-600 hover:bg-green-700"
                      onClick={() => handleAction(m.id, "approved")}>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 h-8 text-xs gap-1.5 text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => handleAction(m.id, "rejected")}>
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6">
      <Section title="Pending Review" items={pending} color="bg-amber-500" />
      <Section title="Previously Rejected" items={rejected} color="bg-red-500" />
    </div>
  );
}
