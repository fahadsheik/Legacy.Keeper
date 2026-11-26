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

interface AccessRule {
  id: string;
  name: string;
  triggerCondition: string;
  waitingPeriod: number;
  requiredApprovals: number;
  allowedRoles: string[];
  enabled: boolean;
}

export function EmergencyAccessRules() {
  const [rules, setRules] = useState<AccessRule[]>([
    {
      id: '1',
      name: 'Death Certificate Verification',
      triggerCondition: 'death_certificate_uploaded',
      waitingPeriod: 72,
      requiredApprovals: 2,
      allowedRoles: ['trustee', 'nominee'],
      enabled: true,
    },
  ]);

  const [autoActivation, setAutoActivation] = useState(false);
  const [requireMultipleVerifiers, setRequireMultipleVerifiers] = useState(true);
  const [minimumWaitingPeriod, setMinimumWaitingPeriod] = useState(48);

  const addRule = () => {
    const newRule: AccessRule = {
      id: Date.now().toString(),
      name: '',
      triggerCondition: '',
      waitingPeriod: 48,
      requiredApprovals: 1,
      allowedRoles: [],
      enabled: true,
    };
    setRules([...rules, newRule]);
  };

  const removeRule = (id: string) => {
    setRules(rules.filter(rule => rule.id !== id));
  };

  const updateRule = (id: string, updates: Partial<AccessRule>) => {
    setRules(rules.map(rule => rule.id === id ? { ...rule, ...updates } : rule));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Global Emergency Access Settings</CardTitle>
          <CardDescription>Configure default settings for emergency access protocols</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto-Activation</Label>
              <p className="text-sm text-muted-foreground">
                Automatically activate emergency access when conditions are met
              </p>
            </div>
            <Switch checked={autoActivation} onCheckedChange={setAutoActivation} />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Require Multiple Verifiers</Label>
              <p className="text-sm text-muted-foreground">
                Require multiple trustees to verify emergency access requests
              </p>
            </div>
            <Switch checked={requireMultipleVerifiers} onCheckedChange={setRequireMultipleVerifiers} />
          </div>

          <div className="space-y-2">
            <Label>Minimum Waiting Period (hours)</Label>
            <Input
              type="number"
              value={minimumWaitingPeriod}
              onChange={(e) => setMinimumWaitingPeriod(Number(e.target.value))}
              min={0}
            />
            <p className="text-sm text-muted-foreground">
              Minimum time before emergency access can be granted
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Emergency Access Rules</CardTitle>
              <CardDescription>Define specific rules for different emergency scenarios</CardDescription>
            </div>
            <Button onClick={addRule} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Rule
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {rules.map((rule) => (
            <Card key={rule.id}>
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={rule.enabled}
                      onCheckedChange={(checked) => updateRule(rule.id, { enabled: checked })}
                    />
                    <Label>Rule Enabled</Label>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => removeRule(rule.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Rule Name</Label>
                    <Input
                      value={rule.name}
                      onChange={(e) => updateRule(rule.id, { name: e.target.value })}
                      placeholder="e.g., Death Certificate Verification"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Trigger Condition</Label>
                    <Select
                      value={rule.triggerCondition}
                      onValueChange={(value) => updateRule(rule.id, { triggerCondition: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select condition" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="death_certificate_uploaded">Death Certificate Uploaded</SelectItem>
                        <SelectItem value="manual_request">Manual Request</SelectItem>
                        <SelectItem value="inactivity_period">Inactivity Period</SelectItem>
                        <SelectItem value="trustee_initiated">Trustee Initiated</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Waiting Period (hours)</Label>
                    <Input
                      type="number"
                      value={rule.waitingPeriod}
                      onChange={(e) => updateRule(rule.id, { waitingPeriod: Number(e.target.value) })}
                      min={0}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Required Approvals</Label>
                    <Input
                      type="number"
                      value={rule.requiredApprovals}
                      onChange={(e) => updateRule(rule.id, { requiredApprovals: Number(e.target.value) })}
                      min={1}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button>
          <Save className="h-4 w-4 mr-2" />
          Save Changes
        </Button>
      </div>
    </div>
  );
}
