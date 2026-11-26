"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Bell, GitBranch, Palette, Shield, Clock } from "lucide-react";
import { PersonalPreferences } from "./personal-preferences";
import { NotificationSettings } from "./notification-settings";
import { WorkflowCustomization } from "./workflow-customization";
import { InterfacePersonalization } from "./interface-personalization";

interface Props { agentName: string; agentEmail: string; }

export function SupportSettingsClient({ agentName, agentEmail }: Props) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Personal preferences, notifications, and workflow customization</p>
      </div>

      {/* Status bar */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "2FA",          value: "Enabled",   icon: Shield, color: "text-green-600", bg: "bg-green-50" },
          { label: "Last Login",   value: "Apr 28",    icon: Clock,  color: "text-blue-600",  bg: "bg-blue-50" },
          { label: "Notifications",value: "On",        icon: Bell,   color: "text-purple-600",bg: "bg-purple-50" },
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

      <Tabs defaultValue="personal" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="personal" className="flex items-center gap-1.5 text-xs">
            <User className="h-3.5 w-3.5" /> Personal Preferences
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-1.5 text-xs">
            <Bell className="h-3.5 w-3.5" /> Notification Settings
          </TabsTrigger>
          <TabsTrigger value="workflow" className="flex items-center gap-1.5 text-xs">
            <GitBranch className="h-3.5 w-3.5" /> Workflow Customization
          </TabsTrigger>
          <TabsTrigger value="interface" className="flex items-center gap-1.5 text-xs">
            <Palette className="h-3.5 w-3.5" /> Interface
          </TabsTrigger>
        </TabsList>

        <TabsContent value="personal">
          <PersonalPreferences agentName={agentName} agentEmail={agentEmail} />
        </TabsContent>
        <TabsContent value="notifications">
          <NotificationSettings />
        </TabsContent>
        <TabsContent value="workflow">
          <WorkflowCustomization />
        </TabsContent>
        <TabsContent value="interface">
          <InterfacePersonalization />
        </TabsContent>
      </Tabs>
    </div>
  );
}
