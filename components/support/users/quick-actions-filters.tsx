"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, ArrowUpDown, X } from "lucide-react";
import type { LogSortKey } from "./quick-actions-client";

interface Props {
  search: string; setSearch: (v: string) => void;
  filterAction: string; setFilterAction: (v: string) => void;
  filterDate: string; setFilterDate: (v: string) => void;
  filterStatus: string; setFilterStatus: (v: string) => void;
  sortKey: LogSortKey; setSortKey: (v: LogSortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  resultCount: number; totalCount: number;
}

export function QuickActionsFilters({
  search, setSearch, filterAction, setFilterAction, filterDate, setFilterDate,
  filterStatus, setFilterStatus, sortKey, setSortKey, sortDir, setSortDir,
  resultCount, totalCount,
}: Props) {
  const hasFilters = filterAction !== "all" || filterDate !== "all" || filterStatus !== "all" || !!search;
  const clearAll = () => { setSearch(""); setFilterAction("all"); setFilterDate("all"); setFilterStatus("all"); };

  return (
    <div>
      <p className="text-sm font-semibold text-gray-700 mb-3">Action Log</p>
      <div className="space-y-3 bg-white border rounded-xl p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by user, email, action, or log ID…" className="pl-8 h-8 text-sm"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground whitespace-nowrap">Sort:</span>
            <Select value={sortKey} onValueChange={v => setSortKey(v as LogSortKey)}>
              <SelectTrigger className="h-8 text-xs w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="timestamp">Date (Newest)</SelectItem>
                <SelectItem value="actionType">Action Type (A–Z)</SelectItem>
                <SelectItem value="frequency">Frequency (High–Low)</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" className="h-8 w-8 p-0"
              onClick={() => setSortDir(sortDir === "asc" ? "desc" : "asc")}>
              <ArrowUpDown className="h-3.5 w-3.5" />
            </Button>
          </div>

          {hasFilters && (
            <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground gap-1" onClick={clearAll}>
              <X className="h-3.5 w-3.5" /> Clear
            </Button>
          )}
          <span className="text-xs text-muted-foreground ml-auto">{resultCount} of {totalCount}</span>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {[
            {
              label: "Action Type", value: filterAction, set: setFilterAction,
              options: [
                ["all","All Actions"],
                ["Password Reset","Password Reset"],
                ["Trial Extension","Trial Extension"],
                ["Verification Resend","Verification Resend"],
                ["Plan Changes","Plan Changes"],
                ["2FA Reset","2FA Reset"],
                ["Account Unlock","Account Unlock"],
                ["Subscription Activate","Subscription Activate"],
                ["Send Communication","Send Communication"],
              ],
            },
            {
              label: "Date", value: filterDate, set: setFilterDate,
              options: [["all","All Time"],["today","Today"],["week","This Week"],["month","This Month"]],
            },
            {
              label: "Status", value: filterStatus, set: setFilterStatus,
              options: [["all","All Status"],["success","Success"],["failed","Failed"],["pending","Pending"]],
            },
          ].map(f => (
            <div key={f.label} className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground whitespace-nowrap">{f.label}:</span>
              <Select value={f.value} onValueChange={f.set}>
                <SelectTrigger className={`h-8 text-xs w-44 ${f.value !== "all" ? "border-[#0f4c75] text-[#0f4c75]" : ""}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {f.options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
