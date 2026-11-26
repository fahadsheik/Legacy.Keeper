"use client";

import { RefreshCw, CalendarClock, Mail, CreditCard, Lock, Unlock, Zap, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ActionType } from "./quick-actions-client";

interface ActionDef {
  type: ActionType;
  description: string;
  icon: React.ElementType;
  color: string;
  bg: string;
  border: string;
  risk: "low" | "medium" | "high";
}

const ACTIONS: ActionDef[] = [
  { type: "Password Reset",        description: "Send password reset link to user's email",    icon: RefreshCw,      color: "text-blue-600",   bg: "bg-blue-50",   border: "border-blue-200",   risk: "low" },
  { type: "Trial Extension",       description: "Extend user's free trial period",              icon: CalendarClock,  color: "text-amber-600",  bg: "bg-amber-50",  border: "border-amber-200",  risk: "medium" },
  { type: "Verification Resend",   description: "Resend email verification link",               icon: Mail,           color: "text-green-600",  bg: "bg-green-50",  border: "border-green-200",  risk: "low" },
  { type: "Plan Changes",          description: "Upgrade or downgrade user's subscription",     icon: CreditCard,     color: "text-purple-600", bg: "bg-purple-50", border: "border-purple-200", risk: "high" },
  { type: "2FA Reset",             description: "Clear two-factor authentication for user",     icon: Lock,           color: "text-red-600",    bg: "bg-red-50",    border: "border-red-200",    risk: "high" },
  { type: "Account Unlock",        description: "Unlock a suspended or locked account",         icon: Unlock,         color: "text-teal-600",   bg: "bg-teal-50",   border: "border-teal-200",   risk: "medium" },
  { type: "Subscription Activate", description: "Manually activate a user's subscription",     icon: Zap,            color: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-200", risk: "high" },
  { type: "Send Communication",    description: "Send a direct message or notification",        icon: Send,           color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-200", risk: "low" },
];

const riskBadge = { low: "bg-green-100 text-green-700", medium: "bg-amber-100 text-amber-700", high: "bg-red-100 text-red-700" };

interface Props { freqMap: Record<string, number>; onExecute: (a: ActionType) => void; }

export function QuickActionCards({ freqMap, onExecute }: Props) {
  return (
    <div>
      <p className="text-sm font-semibold text-gray-700 mb-3">Available Actions</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {ACTIONS.map(action => {
          const Icon = action.icon;
          const freq = freqMap[action.type] || 0;
          return (
            <button key={action.type} onClick={() => onExecute(action.type)}
              className={`flex flex-col items-start gap-3 p-4 rounded-xl border ${action.border} bg-white hover:shadow-md hover:scale-[1.02] transition-all text-left group`}>
              <div className="flex items-center justify-between w-full">
                <div className={`p-2 rounded-lg ${action.bg} group-hover:scale-110 transition-transform`}>
                  <Icon className={`h-4 w-4 ${action.color}`} />
                </div>
                <div className="flex items-center gap-1">
                  {freq > 0 && (
                    <span className="text-xs font-bold text-muted-foreground">{freq}×</span>
                  )}
                  <Badge className={`text-xs border-0 ${riskBadge[action.risk]}`}>{action.risk}</Badge>
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{action.type}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{action.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
