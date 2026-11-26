"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, Loader2, AlertTriangle } from "lucide-react";
import type { ActionType, ActionLog } from "./quick-actions-client";

interface Props {
  actionType: ActionType;
  agentName: string;
  onClose: () => void;
  onSuccess: (log: ActionLog) => void;
}

const HIGH_RISK = ["Plan Changes", "2FA Reset", "Subscription Activate"];

const FIELDS: Record<ActionType, { label: string; placeholder: string; type?: string }[]> = {
  "Password Reset":        [{ label: "User Email", placeholder: "user@example.com", type: "email" }],
  "Trial Extension":       [{ label: "User Email", placeholder: "user@example.com", type: "email" }, { label: "Extend by (days)", placeholder: "7", type: "number" }],
  "Verification Resend":   [{ label: "User Email", placeholder: "user@example.com", type: "email" }],
  "Plan Changes":          [{ label: "User Email", placeholder: "user@example.com", type: "email" }, { label: "New Plan", placeholder: "Select plan" }],
  "2FA Reset":             [{ label: "User Email", placeholder: "user@example.com", type: "email" }],
  "Account Unlock":        [{ label: "User Email", placeholder: "user@example.com", type: "email" }],
  "Subscription Activate": [{ label: "User Email", placeholder: "user@example.com", type: "email" }],
  "Send Communication":    [{ label: "User Email", placeholder: "user@example.com", type: "email" }, { label: "Message", placeholder: "Enter message…" }],
};

export function ExecuteActionModal({ actionType, agentName, onClose, onSuccess }: Props) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const isHighRisk = HIGH_RISK.includes(actionType);
  const fields = FIELDS[actionType] || [];

  const handleExecute = async () => {
    if (isHighRisk && !confirmed) return;
    setLoading(true);
    // Simulate async action
    await new Promise(r => setTimeout(r, 1200));
    setLoading(false);
    setDone(true);

    onSuccess({
      id: `AL${Date.now()}`,
      actionType,
      targetUser: values["User Email"]?.split("@")[0] || "Unknown",
      targetEmail: values["User Email"] || "",
      performedBy: agentName,
      timestamp: new Date().toISOString(),
      status: "success",
      note: note || undefined,
    });

    setTimeout(() => { setDone(false); onClose(); }, 1500);
  };

  if (done) {
    return (
      <Dialog open onOpenChange={onClose}>
        <DialogContent className="max-w-sm">
          <div className="flex flex-col items-center py-6 gap-3">
            <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="h-7 w-7 text-green-600" />
            </div>
            <p className="text-base font-semibold text-gray-900">Action Executed</p>
            <p className="text-sm text-muted-foreground text-center">{actionType} completed successfully.</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Execute: {actionType}</DialogTitle>
          <DialogDescription>Fill in the details below to perform this action.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {isHighRisk && (
            <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertTriangle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
              <p className="text-xs text-red-700">
                This is a high-risk action. Please verify the user's identity before proceeding.
              </p>
            </div>
          )}

          {fields.map(field => (
            <div key={field.label} className="space-y-1.5">
              <Label className="text-sm">{field.label}</Label>
              {field.label === "New Plan" ? (
                <Select onValueChange={v => setValues(prev => ({ ...prev, [field.label]: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select plan" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="trial">Trial</SelectItem>
                    <SelectItem value="basic">Basic</SelectItem>
                    <SelectItem value="paid">Paid Annual</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              ) : field.label === "Message" ? (
                <Textarea placeholder={field.placeholder} rows={3}
                  onChange={e => setValues(prev => ({ ...prev, [field.label]: e.target.value }))} />
              ) : (
                <Input type={field.type || "text"} placeholder={field.placeholder}
                  onChange={e => setValues(prev => ({ ...prev, [field.label]: e.target.value }))} />
              )}
            </div>
          ))}

          <div className="space-y-1.5">
            <Label className="text-sm">Internal Note (optional)</Label>
            <Textarea placeholder="Add a note for the action log…" rows={2}
              value={note} onChange={e => setNote(e.target.value)} />
          </div>

          {isHighRisk && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} className="rounded" />
              <span className="text-sm text-gray-700">I confirm this action is authorised and necessary</span>
            </label>
          )}

          <div className="flex gap-2 justify-end pt-2">
            <Button variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
            <Button
              onClick={handleExecute}
              disabled={loading || (isHighRisk && !confirmed)}
              className="bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-1.5"
            >
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Executing…</> : `Execute ${actionType}`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
