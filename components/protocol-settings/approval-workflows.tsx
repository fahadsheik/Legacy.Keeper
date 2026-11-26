'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Save, MoveUp, MoveDown } from 'lucide-react';

interface WorkflowStep {
  id: string;
  order: number;
  approverRole: string;
  requiredCount: number;
  timeoutHours: number;
  autoEscalate: boolean;
}

export function ApprovalWorkflows() {
  const [workflowSteps, setWorkflowSteps] = useState<WorkflowStep[]>([
    {
      id: '1',
      order: 1,
      approverRole: 'trustee',
      requiredCount: 2,
      timeoutHours: 48,
      autoEscalate: true,
    },
    {
      id: '2',
      order: 2,
      approverRole: 'admin',
      requiredCount: 1,
      timeoutHours: 24,
      autoEscalate: false,
    },
  ]);

  const [parallelApproval, setParallelApproval] = useState(false);
  const [allowDelegation, setAllowDelegation] = useState(true);

  const addStep = () => {
    const newStep: WorkflowStep = {
      id: Date.now().toString(),
      order: workflowSteps.length + 1,
      approverRole: 'trustee',
      requiredCount: 1,
      timeoutHours: 24,
      autoEscalate: false,
    };
    setWorkflowSteps([...workflowSteps, newStep]);
  };

  const removeStep = (id: string) => {
    setWorkflowSteps(workflowSteps.filter(step => step.id !== id));
  };

  const updateStep = (id: string, updates: Partial<WorkflowStep>) => {
    setWorkflowSteps(workflowSteps.map(step => step.id === id ? { ...step, ...updates } : step));
  };

  const moveStep = (id: string, direction: 'up' | 'down') => {
    const index = workflowSteps.findIndex(step => step.id === id);
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === workflowSteps.length - 1)) {
      return;
    }

    const newSteps = [...workflowSteps];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newSteps[index], newSteps[targetIndex]] = [newSteps[targetIndex], newSteps[index]];
    
    newSteps.forEach((step, idx) => {
      step.order = idx + 1;
    });

    setWorkflowSteps(newSteps);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Workflow Configuration</CardTitle>
          <CardDescription>Configure how approval requests are processed</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Approval Mode</Label>
            <Select value={parallelApproval ? 'parallel' : 'sequential'} onValueChange={(value) => setParallelApproval(value === 'parallel')}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sequential">Sequential (One step at a time)</SelectItem>
                <SelectItem value="parallel">Parallel (All steps simultaneously)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              {parallelApproval 
                ? 'All approval steps run simultaneously' 
                : 'Approval steps must be completed in order'}
            </p>
          </div>

          <div className="space-y-2">
            <Label>Delegation Settings</Label>
            <Select value={allowDelegation ? 'enabled' : 'disabled'} onValueChange={(value) => setAllowDelegation(value === 'enabled')}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="enabled">Allow Delegation</SelectItem>
                <SelectItem value="disabled">No Delegation</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              {allowDelegation 
                ? 'Approvers can delegate their approval authority' 
                : 'Approvers must personally approve requests'}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Approval Steps</CardTitle>
              <CardDescription>Define the approval workflow steps</CardDescription>
            </div>
            <Button onClick={addStep} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Step
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {workflowSteps.sort((a, b) => a.order - b.order).map((step, index) => (
            <Card key={step.id}>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">Step {step.order}</span>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => moveStep(step.id, 'up')}
                          disabled={index === 0}
                        >
                          <MoveUp className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => moveStep(step.id, 'down')}
                          disabled={index === workflowSteps.length - 1}
                        >
                          <MoveDown className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => removeStep(step.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Approver Role</Label>
                      <Select
                        value={step.approverRole}
                        onValueChange={(value) => updateStep(step.id, { approverRole: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="trustee">Trustee</SelectItem>
                          <SelectItem value="admin">Administrator</SelectItem>
                          <SelectItem value="legal_counsel">Legal Counsel</SelectItem>
                          <SelectItem value="family_member">Family Member</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Required Approvals</Label>
                      <Input
                        type="number"
                        value={step.requiredCount}
                        onChange={(e) => updateStep(step.id, { requiredCount: Number(e.target.value) })}
                        min={1}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Timeout (hours)</Label>
                      <Input
                        type="number"
                        value={step.timeoutHours}
                        onChange={(e) => updateStep(step.id, { timeoutHours: Number(e.target.value) })}
                        min={1}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Auto-Escalate on Timeout</Label>
                      <Select
                        value={step.autoEscalate ? 'yes' : 'no'}
                        onValueChange={(value) => updateStep(step.id, { autoEscalate: value === 'yes' })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="yes">Yes</SelectItem>
                          <SelectItem value="no">No</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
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
          Save Workflow
        </Button>
      </div>
    </div>
  );
}
