"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, AlertCircle, Clock, Plus } from "lucide-react";

interface Task {
  id: string;
  title: string;
  priority: "high" | "medium" | "low";
  due: string;
  done: boolean;
  category: string;
}

const initialTasks: Task[] = [
  { id: "1", title: "Follow up with 12 expiring trial users", priority: "high",   due: "Today",    done: false, category: "Users" },
  { id: "2", title: "Review affiliate commission payouts",    priority: "high",   due: "Today",    done: false, category: "Affiliate" },
  { id: "3", title: "Launch re-engagement email campaign",    priority: "medium", due: "Tomorrow", done: false, category: "Campaign" },
  { id: "4", title: "Onboard 3 new affiliate partners",       priority: "medium", due: "This week",done: false, category: "Affiliate" },
  { id: "5", title: "Update referral code tracking sheet",    priority: "low",    due: "This week",done: true,  category: "Affiliate" },
  { id: "6", title: "Prepare monthly acquisition report",     priority: "medium", due: "Fri",      done: false, category: "Reports" },
];

const priorityConfig = {
  high:   { color: "bg-red-100 text-red-700",    icon: AlertCircle, iconColor: "text-red-500" },
  medium: { color: "bg-amber-100 text-amber-700", icon: Clock,       iconColor: "text-amber-500" },
  low:    { color: "bg-gray-100 text-gray-600",   icon: Circle,      iconColor: "text-gray-400" },
};

/**
 * TaskPriority component with responsive layout
 * Validates: Requirements 12.1, 12.2
 */
export function TaskPriority() {
  const [tasks, setTasks] = useState(initialTasks);

  const toggle = (id: string) =>
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));

  const pending = tasks.filter(t => !t.done);
  const done    = tasks.filter(t => t.done);

  return (
    <Card>
      <CardHeader className="pb-2 p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base sm:text-lg">Task Priorities</CardTitle>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{pending.length} pending</span>
            <Button size="sm" variant="outline" className="h-9 sm:h-7 text-xs min-w-[44px] sm:min-w-0">
              <Plus className="h-3 w-3 sm:mr-1" /> <span className="hidden sm:inline">Add</span>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0">
        <div className="space-y-1.5">
          {[...pending, ...done].map(task => {
            const cfg = priorityConfig[task.priority];
            const PIcon = cfg.icon;
            return (
              <div
                key={task.id}
                className={`flex items-start gap-3 p-2.5 rounded-lg border transition-colors ${
                  task.done ? "bg-gray-50 opacity-60" : "bg-white hover:bg-muted/30"
                }`}
              >
                <button onClick={() => toggle(task.id)} className="mt-0.5 shrink-0 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center">
                  {task.done
                    ? <CheckCircle2 className="h-4 w-4 text-green-500" />
                    : <Circle className="h-4 w-4 text-gray-300" />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium leading-tight ${task.done ? "line-through text-muted-foreground" : ""}`}>
                    {task.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <Badge className={`text-xs border-0 ${cfg.color}`}>{task.priority}</Badge>
                    <span className="text-xs text-muted-foreground">{task.category}</span>
                    <span className="text-xs text-muted-foreground ml-auto">{task.due}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
