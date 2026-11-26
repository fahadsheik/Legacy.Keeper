"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  User, Mail, Phone, CreditCard, Calendar, FileText,
  Users, Shield, Ticket, Activity, Send, RefreshCw, Lock,
} from "lucide-react";
import type { UserRecord } from "./user-lookup-client";

interface Props { user: UserRecord; onClose: () => void; }

const planBadge: Record<string, string> = {
  trial:    "bg-amber-100 text-amber-700",
  basic:    "bg-blue-100 text-blue-700",
  paid:     "bg-green-100 text-green-700",
  advanced: "bg-purple-100 text-purple-700",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function UserProfileModal({ user, onClose }: Props) {
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#0f4c75] text-white flex items-center justify-center font-bold text-lg">
              {user.name[0]}
            </div>
            <div>
              <p className="text-base font-bold">{user.name}</p>
              <p className="text-xs text-muted-foreground font-normal">{user.id} · {user.email}</p>
            </div>
            <Badge className={`ml-auto text-xs border-0 ${planBadge[user.plan]}`}>{user.plan}</Badge>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="overview">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="subscription">Subscription</TabsTrigger>
            <TabsTrigger value="actions">Quick Actions</TabsTrigger>
          </TabsList>

          {/* Overview */}
          <TabsContent value="overview" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Email",       value: user.email,  icon: Mail },
                { label: "Phone",       value: user.phone || "Not provided", icon: Phone },
                { label: "Joined",      value: formatDate(user.created), icon: Calendar },
                { label: "Last Active", value: formatDate(user.lastActive), icon: Activity },
                { label: "Login Count", value: `${user.loginCount} logins`, icon: Activity },
                { label: "Status",      value: user.status, icon: Shield },
              ].map(item => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
                    <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className="text-sm font-medium capitalize">{item.value}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Usage stats */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Account Usage</p>
              <div className="grid grid-cols-4 gap-3 text-center">
                {[
                  { label: "Documents",  value: user.documents,  icon: FileText,  color: "text-blue-600",   bg: "bg-blue-50" },
                  { label: "Nominees",   value: user.nominees,   icon: Users,     color: "text-green-600",  bg: "bg-green-50" },
                  { label: "Trustees",   value: user.trustees,   icon: Shield,    color: "text-purple-600", bg: "bg-purple-50" },
                  { label: "Open Tickets",value: user.openTickets,icon: Ticket,   color: "text-amber-600",  bg: "bg-amber-50" },
                ].map(s => {
                  const Icon = s.icon;
                  return (
                    <div key={s.label} className={`rounded-lg p-3 ${s.bg}`}>
                      <Icon className={`h-4 w-4 ${s.color} mx-auto mb-1`} />
                      <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                      <p className="text-xs text-muted-foreground">{s.label}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {user.tags.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {user.tags.map(tag => (
                    <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full border">{tag}</span>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* Subscription */}
          <TabsContent value="subscription" className="space-y-4 mt-4">
            <div className="bg-gray-50 rounded-xl border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Current Plan</p>
                <Badge className={`text-xs border-0 ${planBadge[user.plan]}`}>{user.plan}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Joined</p>
                  <p className="font-medium">{formatDate(user.created)}</p>
                </div>
                {user.renewalDate && (
                  <div>
                    <p className="text-xs text-muted-foreground">Renewal Date</p>
                    <p className="font-medium">{formatDate(user.renewalDate)}</p>
                  </div>
                )}
                {user.trialExpiry && (
                  <div>
                    <p className="text-xs text-muted-foreground">Trial Expires</p>
                    <p className="font-medium text-amber-600">{formatDate(user.trialExpiry)}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-muted-foreground">Total Spent</p>
                  <p className="font-medium text-green-600">₹{user.totalSpent.toLocaleString("en-IN")}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Resolved Tickets</p>
                  <p className="font-medium">{user.resolvedTickets}</p>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="gap-1.5 flex-1">
                <CreditCard className="h-3.5 w-3.5" /> View Payment History
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5 flex-1">
                <RefreshCw className="h-3.5 w-3.5" /> Manage Subscription
              </Button>
            </div>
          </TabsContent>

          {/* Quick Actions */}
          <TabsContent value="actions" className="mt-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Send Email",          icon: Send,     color: "text-blue-600",   bg: "bg-blue-50",   desc: "Send a direct email to user" },
                { label: "Reset Password",      icon: RefreshCw,color: "text-amber-600",  bg: "bg-amber-50",  desc: "Send password reset link" },
                { label: "Reset 2FA",           icon: Lock,     color: "text-purple-600", bg: "bg-purple-50", desc: "Clear two-factor authentication" },
                { label: "View All Tickets",    icon: Ticket,   color: "text-green-600",  bg: "bg-green-50",  desc: "See all tickets for this user" },
                { label: "Access Subscription", icon: CreditCard,color:"text-indigo-600", bg: "bg-indigo-50", desc: "View and modify subscription" },
                { label: "View Profile",        icon: User,     color: "text-teal-600",   bg: "bg-teal-50",   desc: "Open full user profile" },
              ].map(action => {
                const Icon = action.icon;
                return (
                  <button key={action.label}
                    className="flex items-center gap-3 p-3 rounded-xl border bg-white hover:shadow-sm hover:border-[#0f4c75]/30 transition-all text-left">
                    <div className={`p-2 rounded-lg ${action.bg} shrink-0`}>
                      <Icon className={`h-4 w-4 ${action.color}`} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{action.label}</p>
                      <p className="text-xs text-muted-foreground">{action.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
