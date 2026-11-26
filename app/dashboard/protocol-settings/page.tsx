'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { EmergencyAccessRules } from '@/components/protocol-settings/emergency-access-rules';
import { VerificationRequirements } from '@/components/protocol-settings/verification-requirements';
import { ApprovalWorkflows } from '@/components/protocol-settings/approval-workflows';
import { NotificationSettings } from '@/components/protocol-settings/notification-settings';
import { DocumentationRequirements } from '@/components/protocol-settings/documentation-requirements';
import { EscalationProcedures } from '@/components/protocol-settings/escalation-procedures';
import { Shield, CheckCircle, GitBranch, Bell, FileText, AlertTriangle } from 'lucide-react';

export default function ProtocolSettingsPage() {
  const [activeTab, setActiveTab] = useState('emergency-access');

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Protocol Settings</h1>
          <p className="text-muted-foreground mt-2">
            Configure emergency access rules, verification requirements, and approval workflows
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="emergency-access" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Emergency Access
          </TabsTrigger>
          <TabsTrigger value="verification" className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            Verification
          </TabsTrigger>
          <TabsTrigger value="workflows" className="flex items-center gap-2">
            <GitBranch className="h-4 w-4" />
            Workflows
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="documentation" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Documentation
          </TabsTrigger>
          <TabsTrigger value="escalation" className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Escalation
          </TabsTrigger>
        </TabsList>

        <TabsContent value="emergency-access">
          <EmergencyAccessRules />
        </TabsContent>

        <TabsContent value="verification">
          <VerificationRequirements />
        </TabsContent>

        <TabsContent value="workflows">
          <ApprovalWorkflows />
        </TabsContent>

        <TabsContent value="notifications">
          <NotificationSettings />
        </TabsContent>

        <TabsContent value="documentation">
          <DocumentationRequirements />
        </TabsContent>

        <TabsContent value="escalation">
          <EscalationProcedures />
        </TabsContent>
      </Tabs>
    </div>
  );
}
