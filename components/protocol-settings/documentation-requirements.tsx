'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Save } from 'lucide-react';

interface DocumentRequirement {
  id: string;
  name: string;
  required: boolean;
  format: string[];
  maxSize: number;
  expiryDays: number;
}

export function DocumentationRequirements() {
  const [requirements, setRequirements] = useState<DocumentRequirement[]>([
    {
      id: '1',
      name: 'Death Certificate',
      required: true,
      format: ['PDF', 'JPG', 'PNG'],
      maxSize: 10,
      expiryDays: 0,
    },
    {
      id: '2',
      name: 'Government ID',
      required: true,
      format: ['PDF', 'JPG', 'PNG'],
      maxSize: 5,
      expiryDays: 365,
    },
  ]);

  const [requireDigitalSignature, setRequireDigitalSignature] = useState(true);
  const [requireNotarization, setRequireNotarization] = useState(false);
  const [autoVerification, setAutoVerification] = useState(false);
  const [retentionPeriod, setRetentionPeriod] = useState('7');

  const addRequirement = () => {
    const newReq: DocumentRequirement = {
      id: Date.now().toString(),
      name: '',
      required: false,
      format: ['PDF'],
      maxSize: 5,
      expiryDays: 0,
    };
    setRequirements([...requirements, newReq]);
  };

  const removeRequirement = (id: string) => {
    setRequirements(requirements.filter(req => req.id !== id));
  };

  const updateRequirement = (id: string, updates: Partial<DocumentRequirement>) => {
    setRequirements(requirements.map(req => req.id === id ? { ...req, ...updates } : req));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Document Verification Settings</CardTitle>
          <CardDescription>Configure how documents are verified and stored</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Require Digital Signature</Label>
              <p className="text-sm text-muted-foreground">
                All documents must be digitally signed
              </p>
            </div>
            <Switch checked={requireDigitalSignature} onCheckedChange={setRequireDigitalSignature} />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Require Notarization</Label>
              <p className="text-sm text-muted-foreground">
                Documents must be notarized by a certified notary
              </p>
            </div>
            <Switch checked={requireNotarization} onCheckedChange={setRequireNotarization} />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Automatic Verification</Label>
              <p className="text-sm text-muted-foreground">
                Use AI to automatically verify document authenticity
              </p>
            </div>
            <Switch checked={autoVerification} onCheckedChange={setAutoVerification} />
          </div>

          <div className="space-y-2">
            <Label>Document Retention Period (years)</Label>
            <Input
              type="number"
              value={retentionPeriod}
              onChange={(e) => setRetentionPeriod(e.target.value)}
              min={1}
            />
            <p className="text-sm text-muted-foreground">
              How long to retain documents after emergency access is granted
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Required Documents</CardTitle>
              <CardDescription>Define which documents are required for emergency access</CardDescription>
            </div>
            <Button onClick={addRequirement} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Document
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {requirements.map((req) => (
            <Card key={req.id}>
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={req.required}
                      onCheckedChange={(checked) => updateRequirement(req.id, { required: checked as boolean })}
                    />
                    <Label>Required Document</Label>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => removeRequirement(req.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Document Name</Label>
                    <Input
                      value={req.name}
                      onChange={(e) => updateRequirement(req.id, { name: e.target.value })}
                      placeholder="e.g., Death Certificate"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Allowed Formats</Label>
                    <Select
                      value={req.format.join(',')}
                      onValueChange={(value) => updateRequirement(req.id, { format: value.split(',') })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PDF">PDF Only</SelectItem>
                        <SelectItem value="PDF,JPG,PNG">PDF, JPG, PNG</SelectItem>
                        <SelectItem value="PDF,DOCX">PDF, DOCX</SelectItem>
                        <SelectItem value="PDF,JPG,PNG,DOCX">All Formats</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Max File Size (MB)</Label>
                    <Input
                      type="number"
                      value={req.maxSize}
                      onChange={(e) => updateRequirement(req.id, { maxSize: Number(e.target.value) })}
                      min={1}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Validity Period (days)</Label>
                    <Input
                      type="number"
                      value={req.expiryDays}
                      onChange={(e) => updateRequirement(req.id, { expiryDays: Number(e.target.value) })}
                      min={0}
                    />
                    <p className="text-xs text-muted-foreground">0 = No expiry</p>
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
          Save Requirements
        </Button>
      </div>
    </div>
  );
}
