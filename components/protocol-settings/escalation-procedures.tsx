'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2, Save } from 'lucide-react';

interface EscalationRule {
  id: string;
  trigger: string;
  timeoutHours: number;
  escalateTo: string;
  notifyMethod: string;
  autoApprove: boolean;
}

export function EscalationProcedures() {
  const [escalationRules, setEscalationRules] = useState<EscalationRule[]>([
    {
      id: '1',
      trigger: 'approval_timeout',
      timeoutHours: 48,
      escalateTo: 'admin',
      notifyMethod: 'email_sms',
      autoApprove: false,
    },
  ]);

  const [enableAutoEscalation, setEnableAutoEscalation] = useState(true);
  const [maxEscalationLevels, setMaxEscalationLevels] = useState('3');
  const [emergencyOverride, setEmergencyOverride] = useState(false);
  const [escalationNotes, setEscalationNotes] = useState('');

  const addRule = () => {
    const newRule: EscalationRule = {
      id: Date.now().toString(),
      trigger: 'approval_timeout',
      timeoutHours: 24,
      escalateTo: 'admin',
      notifyMethod: 'email',
      autoApprove: false,
    };
    setEscalationRules([...escalationRules, newRule]);
  };

  const removeRule = (id: string) => {
    setEscalationRules(escalationRules.filter(rule => rule.id !== id));
  };

  const updateRule = (id: string, updates: Partial<EscalationRule>) => {
    setEscalationRules(escalationRules.map(rule => rule.id === id ? { ...rule, ...updates } : rule));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Escalation Settings</CardTitle>
          <CardDescription>Configure automatic escalation behavior</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable Auto-Escalation</Label>
              <p className="text-sm text-muted-foreground">
                Automatically escalate requests when conditions are met
              </p>
            </div>
            <Switch checked={enableAutoEscalation} onCheckedChange={setEnableAutoEscalation} />
          </div>

          <div className="space-y-2">
            <Label>Maximum Escalation Levels</Label>
            <Input
              type="number"
              value={maxEscalationLevels}
              onChange={(e) => setMaxEscalationLevels(e.target.value)}
              min={1}
              max={5}
            />
            <p className="text-sm text-muted-foreground">
              Maximum number of times a request can be escalated
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Emergency Override</Label>
              <p className="text-sm text-muted-foreground">
                Allow administrators to bypass escalation procedures in emergencies
              </p>
            </div>
            <Switch checked={emergencyOverride} onCheckedChange={setEmergencyOverride} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Escalation Rules</CardTitle>
              <CardDescription>Define when and how requests should be escalated</CardDescription>
            </div>
            <Button onClick={addRule} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Rule
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {escalationRules.map((rule) => (
            <Card key={rule.id}>
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-center justify-end">
                  <Button variant="ghost" size="sm" onClick={() => removeRule(rule.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Escalation Trigger</Label>
                    <Select
                      value={rule.trigger}
                      onValueChange={(value) => updateRule(rule.id, { trigger: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="approval_timeout">Approval Timeout</SelectItem>
                        <SelectItem value="rejection">Request Rejected</SelectItem>
                        <SelectItem value="no_response">No Response</SelectItem>
                        <SelectItem value="dispute">Dispute Raised</SelectItem>
                        <SelectItem value="manual">Manual Escalation</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Timeout Period (hours)</Label>
                    <Input
                      type="number"
                      value={rule.timeoutHours}
                      onChange={(e) => updateRule(rule.id, { timeoutHours: Number(e.target.value) })}
                      min={1}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Escalate To</Label>
                    <Select
                      value={rule.escalateTo}
                      onValueChange={(value) => updateRule(rule.id, { escalateTo: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Administrator</SelectItem>
                        <SelectItem value="senior_trustee">Senior Trustee</SelectItem>
                        <SelectItem value="legal_counsel">Legal Counsel</SelectItem>
                        <SelectItem value="compliance_officer">Compliance Officer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Notification Method</Label>
                    <Select
                      value={rule.notifyMethod}
                      onValueChange={(value) => updateRule(rule.id, { notifyMethod: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="email">Email Only</SelectItem>
                        <SelectItem value="sms">SMS Only</SelectItem>
                        <SelectItem value="email_sms">Email & SMS</SelectItem>
                        <SelectItem value="phone_call">Phone Call</SelectItem>
                        <SelectItem value="all">All Methods</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    checked={rule.autoApprove}
                    onCheckedChange={(checked) => updateRule(rule.id, { autoApprove: checked })}
                  />
                  <Label>Auto-approve after final escalation</Label>
                </div>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Escalation Notes</CardTitle>
          <CardDescription>Additional instructions for escalation procedures</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={escalationNotes}
            onChange={(e) => setEscalationNotes(e.target.value)}
            placeholder="Enter any additional notes or instructions for handling escalated requests..."
            rows={6}
          />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button>
          <Save className="h-4 w-4 mr-2" />
          Save Procedures
        </Button>
      </div>
    </div>
  );
}
