"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Save } from "lucide-react";
import type { Solution, SolutionCategory } from "./common-solutions-client";

interface Props {
  onClose: () => void;
  onAdd: (s: Solution) => void;
}

export function AddSolutionModal({ onClose, onAdd }: Props) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<SolutionCategory>("Troubleshooting");
  const [problem, setProblem] = useState("");
  const [steps, setSteps] = useState(["", ""]);
  const [notes, setNotes] = useState("");
  const [tags, setTags] = useState("");

  const addStep = () => setSteps(s => [...s, ""]);
  const removeStep = (i: number) => setSteps(s => s.filter((_, idx) => idx !== i));
  const updateStep = (i: number, v: string) => setSteps(s => s.map((step, idx) => idx === i ? v : step));

  const handleSave = () => {
    if (!title.trim() || !problem.trim()) return;
    const newSolution: Solution = {
      id: `CS${String(Date.now()).slice(-3)}`,
      title: title.trim(),
      category,
      problem: problem.trim(),
      steps: steps.filter(s => s.trim()),
      notes: notes.trim(),
      usageCount: 0,
      effectiveness: 0,
      lastUsed: new Date().toISOString().split("T")[0],
      tags: tags.split(",").map(t => t.trim()).filter(Boolean),
      relatedIds: [],
      author: "You",
      updatedAt: new Date().toISOString().split("T")[0],
    };
    onAdd(newSolution);
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#0f4c75]" /> Add New Solution
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Title *</Label>
              <Input placeholder="e.g. Password Reset Guide" className="h-8 text-sm"
                value={title} onChange={e => setTitle(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Category *</Label>
              <Select value={category} onValueChange={v => setCategory(v as SolutionCategory)}>
                <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Troubleshooting","Billing","Account Setup","Emergency","Features","Onboarding"].map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Problem Description *</Label>
            <Textarea placeholder="Describe the problem this solution addresses…" rows={2} className="text-sm"
              value={problem} onChange={e => setProblem(e.target.value)} />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Solution Steps *</Label>
              <Button size="sm" variant="outline" className="h-6 text-xs gap-1" onClick={addStep}>
                <Plus className="h-3 w-3" /> Add Step
              </Button>
            </div>
            {steps.map((step, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0">
                  {i + 1}
                </div>
                <Input placeholder={`Step ${i + 1}…`} className="h-8 text-sm flex-1"
                  value={step} onChange={e => updateStep(i, e.target.value)} />
                {steps.length > 1 && (
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-400 hover:text-red-600"
                    onClick={() => removeStep(i)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Agent Notes (optional)</Label>
            <Textarea placeholder="Tips, caveats, or additional context for agents…" rows={2} className="text-sm"
              value={notes} onChange={e => setNotes(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Tags (comma-separated)</Label>
            <Input placeholder="e.g. password, login, reset" className="h-8 text-sm"
              value={tags} onChange={e => setTags(e.target.value)} />
          </div>

          <div className="flex gap-2 pt-2">
            <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button className="flex-1 bg-[#0f4c75] hover:bg-[#0f4c75]/90 gap-1.5"
              disabled={!title.trim() || !problem.trim()} onClick={handleSave}>
              <Save className="h-4 w-4" /> Save Solution
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
