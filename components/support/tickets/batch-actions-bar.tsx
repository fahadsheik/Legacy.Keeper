"use client";

import { Button } from "@/components/ui/button";
import { UserCheck, ArrowUpCircle, StickyNote, X } from "lucide-react";

interface Props {
  selected: Set<string>;
  onAssignSelf: () => void;
  onEscalate: () => void;
  onClear: () => void;
}

export function BatchActionsBar({ selected, onAssignSelf, onEscalate, onClear }: Props) {
  return (
    <div className="flex items-center gap-3 px-4 py-2.5 bg-[#0f4c75] text-white rounded-lg">
      <span className="text-sm font-semibold">{selected.size} ticket{selected.size !== 1 ? "s" : ""} selected</span>
      <div className="flex items-center gap-2 ml-2">
        <Button size="sm" variant="secondary" className="h-7 text-xs gap-1.5" onClick={onAssignSelf}>
          <UserCheck className="h-3.5 w-3.5" /> Assign to Self
        </Button>
        <Button size="sm" variant="secondary" className="h-7 text-xs gap-1.5" onClick={onEscalate}>
          <ArrowUpCircle className="h-3.5 w-3.5" /> Escalate
        </Button>
        <Button size="sm" variant="secondary" className="h-7 text-xs gap-1.5">
          <StickyNote className="h-3.5 w-3.5" /> Add Note
        </Button>
      </div>
      <Button size="sm" variant="ghost" className="h-7 text-white hover:bg-white/20 ml-auto" onClick={onClear}>
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}
