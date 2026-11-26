"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { GitBranch, Bell, LayoutDashboard, Users } from "lucide-react";
import { WorkflowConfig } from "./workflow-config";
import { NotificationPreferences } from "./notification-preferences";
import { DashboardCustomization } from "./dashboard-customization";
import { CollaborationSettings } from "./collaboration-settings";

export function OpsSettingsClient() {
  const [activeTab, setActiveTab] = useState("workflow");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Configure workflows, notifications, dashboard layout, and collaboration</p>
      </div>

      {/* Status bar */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Workflows",     value: "4",       color: "text-blue-600",   bg: "bg-blue-50",   icon: GitBranch },
          { label: "Notifications", value: "On",      color: "text-green-600",  bg: "bg-green-50",  icon: Bell },
          { label: "Layout",        value: "Default", color: "text-purple-600", bg: "bg-purple-50", icon: LayoutDashboard },
        ].map(s => {
          const Icon = s.icon;
          return (
            <Card key={s.label}>
              <CardContent className="p-3 flex items-center gap-3">
                <div className={`p-2 rounded-lg ${s.bg}`}><Icon className={`h-4 w-4 ${s.color}`} /></div>
                <div>
                  <p className={`text-sm font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="workflow" className="flex items-center gap-1.5 text-xs">
            <GitBranch className="h-3.5 w-3.5" /> Workflow Config
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-1.5 text-xs">
            <Bell className="h-3.5 w-3.5" /> Notifications
          </TabsTrigger>
          <TabsTrigger value="dashboard" className="flex items-center gap-1.5 text-xs">
            <LayoutDashboard className="h-3.5 w-3.5" /> Dashboard
          </TabsTrigger>
          <TabsTrigger value="collaboration" className="flex items-center gap-1.5 text-xs">
            <Users className="h-3.5 w-3.5" /> Collaboration
          </TabsTrigger>
        </TabsList>

        <TabsContent value="workflow"><WorkflowConfig /></TabsContent>
        <TabsContent value="notifications"><NotificationPreferences /></TabsContent>
        <TabsContent value="dashboard"><DashboardCustomization /></TabsContent>
        <TabsContent value="collaboration"><CollaborationSettings /></TabsContent>
      </Tabs>
    </div>
  );
}
