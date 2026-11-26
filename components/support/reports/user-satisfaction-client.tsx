"use client";

import { useState, useMemo } from "react";
import { ReportsTabs } from "./reports-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import {
  Star, TrendingUp, TrendingDown, Download, Search,
  ArrowUpDown, ChevronUp, ChevronDown, MessageSquare,
  ThumbsUp, ThumbsDown, Minus, Lightbulb,
} from "lucide-react";

interface FeedbackEntry {
  id: string;
  ticketId: string;
  userName: string;
  issueType: string;
  rating: number;
  sentiment: "positive" | "neutral" | "negative";
  comment: string;
  agent: string;
  date: string;
  resolutionTime: number;
}

const FEEDBACK: FeedbackEntry[] = [
  { id: "f01", ticketId: "T001", userName: "Priya Sharma",   issueType: "Account Access",  rating: 5, sentiment: "positive", comment: "Quick and helpful! Resolved my issue in minutes. Very impressed with the support team.", agent: "Riya Kapoor",  date: "2025-04-28", resolutionTime: 28 },
  { id: "f02", ticketId: "T002", userName: "Rahul Verma",    issueType: "Payment Failed",  rating: 4, sentiment: "positive", comment: "Resolved but delayed. The agent was polite and kept me updated throughout.", agent: "Karan Mehta", date: "2025-04-27", resolutionTime: 90 },
  { id: "f03", ticketId: "T003", userName: "Ananya Patel",   issueType: "Nominee Setup",   rating: 3, sentiment: "neutral",  comment: "Took a bit long but eventually resolved. Could be faster.", agent: "Karan Mehta", date: "2025-04-27", resolutionTime: 45 },
  { id: "f04", ticketId: "T004", userName: "Vikram Singh",   issueType: "Document Upload", rating: 5, sentiment: "positive", comment: "Excellent support! The agent walked me through every step patiently.", agent: "Riya Kapoor",  date: "2025-04-26", resolutionTime: 15 },
  { id: "f05", ticketId: "T005", userName: "Meera Nair",     issueType: "Subscription",    rating: 2, sentiment: "negative", comment: "Took too long to resolve. I had to follow up multiple times. Not satisfied.", agent: "Amit Tiwari", date: "2025-04-25", resolutionTime: 180 },
  { id: "f06", ticketId: "T006", userName: "Aditya Joshi",   issueType: "Will Document",   rating: 5, sentiment: "positive", comment: "Super helpful and fast! Best support experience I've had.", agent: "Riya Kapoor",  date: "2025-04-25", resolutionTime: 20 },
  { id: "f07", ticketId: "T007", userName: "Kavya Iyer",     issueType: "Account Access",  rating: 4, sentiment: "positive", comment: "Good support. Issue resolved on first contact. Minor delay in response.", agent: "Karan Mehta", date: "2025-04-24", resolutionTime: 35 },
  { id: "f08", ticketId: "T008", userName: "Rohan Das",      issueType: "Trustee Invite",  rating: 4, sentiment: "positive", comment: "Helpful agent. Resent the invitation and it worked. Thank you!", agent: "Karan Mehta", date: "2025-04-24", resolutionTime: 12 },
  { id: "f09", ticketId: "T009", userName: "Sneha Kulkarni", issueType: "Payment Failed",  rating: 1, sentiment: "negative", comment: "Terrible experience. Took 3 days to resolve a simple refund. Unacceptable.", agent: "Amit Tiwari", date: "2025-04-23", resolutionTime: 240 },
  { id: "f10", ticketId: "T010", userName: "Arjun Reddy",    issueType: "Subscription",    rating: 3, sentiment: "neutral",  comment: "Average experience. The issue was resolved but the process was confusing.", agent: "Riya Kapoor",  date: "2025-04-22", resolutionTime: 55 },
  { id: "f11", ticketId: "T011", userName: "Divya Sharma",   issueType: "Document Upload", rating: 5, sentiment: "positive", comment: "Amazing! Fixed my upload issue instantly. Very knowledgeable agent.", agent: "Riya Kapoor",  date: "2025-04-22", resolutionTime: 10 },
  { id: "f12", ticketId: "T012", userName: "Suresh Rao",     issueType: "Account Access",  rating: 4, sentiment: "positive", comment: "Good response time. Agent was professional and resolved the issue.", agent: "Amit Tiwari", date: "2025-04-21", resolutionTime: 40 },
];

const trendData = [
  { month: "Nov", avgCsat: 4.2, positive: 68, negative: 12 },
  { month: "Dec", avgCsat: 4.4, positive: 72, negative: 10 },
  { month: "Jan", avgCsat: 4.5, positive: 75, negative: 9 },
  { month: "Feb", avgCsat: 4.6, positive: 78, negative: 8 },
  { month: "Mar", avgCsat: 4.7, positive: 80, negative: 7 },
  { month: "Apr", avgCsat: 4.8, positive: 83, negative: 6 },
];

const issueTypeCsat = [
  { type: "Account Access",  avg: 4.7 },
  { type: "Document Upload", avg: 5.0 },
  { type: "Payment Failed",  avg: 3.2 },
  { type: "Subscription",    avg: 3.5 },
  { type: "Nominee Setup",   avg: 3.8 },
  { type: "Trustee Invite",  avg: 4.4 },
  { type: "Will Document",   avg: 5.0 },
];

const RECOMMENDATIONS = [
  { issue: "Payment Failed",  rec: "Reduce resolution time — avg 165min vs 45min target. Add dedicated payment specialist.", priority: "high" },
  { issue: "Subscription",    rec: "Improve first-contact resolution. 60% of subscription tickets require follow-up.", priority: "high" },
  { issue: "Nominee Setup",   rec: "Create a self-service guide. Most issues are user-error, not technical.", priority: "medium" },
  { issue: "Account Access",  rec: "Maintain current performance. CSAT 4.7 — consider as best practice template.", priority: "low" },
];

type SortKey = "rating" | "issueType" | "date" | "resolutionTime";

export function UserSatisfactionClient() {
  const [sortKey, setSortKey] = useState<SortKey>("rating");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterIssue, setFilterIssue] = useState("all");
  const [filterSentiment, setFilterSentiment] = useState("all");
  const [filterRating, setFilterRating] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    let list = [...FEEDBACK];
    if (filterIssue !== "all") list = list.filter(f => f.issueType === filterIssue);
    if (filterSentiment !== "all") list = list.filter(f => f.sentiment === filterSentiment);
    if (filterRating !== "all") {
      if (filterRating === "5") list = list.filter(f => f.rating === 5);
      else if (filterRating === "4") list = list.filter(f => f.rating === 4);
      else if (filterRating === "3") list = list.filter(f => f.rating === 3);
      else list = list.filter(f => f.rating <= 2);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(f => f.userName.toLowerCase().includes(q) || f.comment.toLowerCase().includes(q) || f.ticketId.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      const av = sortKey === "issueType" ? a.issueType : sortKey === "date" ? a.date : sortKey === "resolutionTime" ? a.resolutionTime : a.rating;
      const bv = sortKey === "issueType" ? b.issueType : sortKey === "date" ? b.date : sortKey === "resolutionTime" ? b.resolutionTime : b.rating;
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [FEEDBACK, filterIssue, filterSentiment, filterRating, search, sortKey, sortDir]);

  const avgCsat = (FEEDBACK.reduce((s, f) => s + f.rating, 0) / FEEDBACK.length).toFixed(1);
  const positive = FEEDBACK.filter(f => f.sentiment === "positive").length;
  const neutral  = FEEDBACK.filter(f => f.sentiment === "neutral").length;
  const negative = FEEDBACK.filter(f => f.sentiment === "negative").length;

  const pieData = [
    { name: "Positive", value: positive, color: "#22c55e" },
    { name: "Neutral",  value: neutral,  color: "#f59e0b" },
    { name: "Negative", value: negative, color: "#ef4444" },
  ];

  const handleExport = () => {
    const csv = [
      ["Ticket ID", "User", "Issue Type", "Rating", "Sentiment", "Comment", "Agent", "Date"],
      ...filtered.map(f => [f.ticketId, f.userName, f.issueType, f.rating, f.sentiment, `"${f.comment}"`, f.agent, f.date]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "user-satisfaction.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const SortBtn = ({ col, label }: { col: SortKey; label: string }) => (
    <button onClick={() => { if (sortKey === col) setSortDir(d => d === "asc" ? "desc" : "asc"); else { setSortKey(col); setSortDir("desc"); } }}
      className="flex items-center gap-1 hover:text-gray-900 transition-colors text-xs font-semibold uppercase tracking-wide">
      {label}<ArrowUpDown className="h-3 w-3 ml-0.5" />
    </button>
  );

  const StarRating = ({ rating }: { rating: number }) => (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <Star key={i} className={`h-3.5 w-3.5 ${i <= rating ? "text-amber-400 fill-amber-400" : "text-gray-200 fill-gray-200"}`} />
      ))}
      <span className="text-xs font-bold ml-1 text-gray-700">{rating}</span>
    </div>
  );

  const sentimentConfig = {
    positive: { badge: "bg-green-100 text-green-700", icon: ThumbsUp },
    neutral:  { badge: "bg-amber-100 text-amber-700", icon: Minus },
    negative: { badge: "bg-red-100 text-red-700",     icon: ThumbsDown },
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Satisfaction</h1>
          <p className="text-sm text-gray-500 mt-0.5">Customer feedback, CSAT scores, and sentiment analysis</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" /> Export Data
          </Button>
          <Button size="sm" className="gap-1.5 text-xs bg-[#0f4c75] hover:bg-[#0f4c75]/90">
            <MessageSquare className="h-3.5 w-3.5" /> Generate Sentiment Analysis
          </Button>
        </div>
      </div>

      <ReportsTabs />

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Avg CSAT Score",  value: `${avgCsat}/5`,                                    color: "text-amber-600",  bg: "bg-amber-50",  icon: Star },
          { label: "Positive",        value: `${Math.round((positive/FEEDBACK.length)*100)}%`,  color: "text-green-600",  bg: "bg-green-50",  icon: ThumbsUp },
          { label: "Neutral",         value: `${Math.round((neutral/FEEDBACK.length)*100)}%`,   color: "text-amber-600",  bg: "bg-amber-50",  icon: Minus },
          { label: "Negative",        value: `${Math.round((negative/FEEDBACK.length)*100)}%`,  color: "text-red-600",    bg: "bg-red-50",    icon: ThumbsDown },
        ].map(k => {
          const Icon = k.icon;
          return (
            <Card key={k.label}>
              <CardContent className="p-3 flex items-center gap-3">
                <div className={`p-2 rounded-lg ${k.bg}`}><Icon className={`h-4 w-4 ${k.color}`} /></div>
                <div>
                  <p className={`text-xl font-bold ${k.color}`}>{k.value}</p>
                  <p className="text-xs text-muted-foreground">{k.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardContent className="p-4">
            <p className="text-sm font-semibold mb-3">CSAT Trend & Sentiment (6 months)</p>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trendData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left" domain={[3.5, 5]} tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tickFormatter={v => `${v}%`} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Line yAxisId="left" type="monotone" dataKey="avgCsat" name="Avg CSAT" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
                <Bar yAxisId="right" dataKey="positive" name="Positive %" fill="#bbf7d0" radius={[3, 3, 0, 0]} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold mb-3">Sentiment Distribution</p>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={65} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {pieData.map(entry => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-3 mt-2">
              {pieData.map(d => (
                <div key={d.name} className="flex items-center gap-1">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-xs text-muted-foreground">{d.name}: {d.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* CSAT by issue type */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-semibold mb-3">Avg CSAT by Issue Type</p>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={issueTypeCsat} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis type="number" domain={[0, 5]} tick={{ fontSize: 10 }} />
              <YAxis type="category" dataKey="type" tick={{ fontSize: 10 }} width={110} />
              <Tooltip formatter={(v: number) => v.toFixed(1)} />
              <Bar dataKey="avg" name="Avg CSAT" fill="#f59e0b" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="bg-white border rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by user, ticket ID, or comment…" className="pl-8 h-8 text-sm"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <span className="text-xs text-muted-foreground ml-auto">{filtered.length} of {FEEDBACK.length} entries</span>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {[
            { label: "Issue Type", value: filterIssue, set: setFilterIssue,
              options: [["all","All Issues"],["Account Access","Account Access"],["Payment Failed","Payment Failed"],["Document Upload","Document Upload"],["Nominee Setup","Nominee Setup"],["Subscription","Subscription"],["Trustee Invite","Trustee Invite"],["Will Document","Will Document"]] },
            { label: "Sentiment", value: filterSentiment, set: setFilterSentiment,
              options: [["all","All"],["positive","Positive"],["neutral","Neutral"],["negative","Negative"]] },
            { label: "Rating", value: filterRating, set: setFilterRating,
              options: [["all","All Ratings"],["5","⭐⭐⭐⭐⭐ (5)"],["4","⭐⭐⭐⭐ (4)"],["3","⭐⭐⭐ (3)"],["low","⭐⭐ or below"]] },
          ].map(f => (
            <div key={f.label} className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">{f.label}:</span>
              <Select value={f.value} onValueChange={f.set}>
                <SelectTrigger className={`h-8 text-xs w-40 ${f.value !== "all" ? "border-[#0f4c75] text-[#0f4c75]" : ""}`}><SelectValue /></SelectTrigger>
                <SelectContent>{f.options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </div>

      {/* Feedback table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50 text-xs text-gray-500">
                  <th className="px-4 py-3 text-left font-semibold">Ticket ID</th>
                  <th className="px-4 py-3 text-left font-semibold">User Name</th>
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="issueType" label="Issue Type" /></th>
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="rating" label="Feedback" /></th>
                  <th className="px-4 py-3 text-left font-semibold">Sentiment</th>
                  <th className="px-4 py-3 text-left font-semibold">Comments</th>
                  <th className="px-4 py-3 text-left font-semibold">Agent</th>
                  <th className="px-4 py-3 text-left font-semibold"><SortBtn col="date" label="Date" /></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-12 text-center text-gray-400">No feedback matches your filters.</td></tr>
                ) : filtered.map(f => {
                  const sCfg = sentimentConfig[f.sentiment];
                  const SIcon = sCfg.icon;
                  return (
                    <tr key={f.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs font-semibold text-[#0f4c75]">{f.ticketId}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-[#0f4c75] text-white text-xs flex items-center justify-center font-bold shrink-0">
                            {f.userName[0]}
                          </div>
                          <span className="text-sm font-medium text-gray-900">{f.userName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="text-xs">{f.issueType}</Badge>
                      </td>
                      <td className="px-4 py-3"><StarRating rating={f.rating} /></td>
                      <td className="px-4 py-3">
                        <Badge className={`text-xs border-0 flex items-center gap-1 w-fit ${sCfg.badge}`}>
                          <SIcon className="h-3 w-3" />{f.sentiment}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 max-w-64">
                        <p className="text-xs text-gray-700 italic line-clamp-2">"{f.comment}"</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{f.agent}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {new Date(f.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2 border-t bg-gray-50 text-xs text-muted-foreground">
            {filtered.length} feedback entr{filtered.length !== 1 ? "ies" : "y"}
          </div>
        </CardContent>
      </Card>

      {/* Improvement recommendations */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-amber-500" /> Improvement Recommendations
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {RECOMMENDATIONS.map(r => (
              <div key={r.issue} className={`p-3 rounded-xl border ${r.priority === "high" ? "bg-red-50 border-red-200" : r.priority === "medium" ? "bg-amber-50 border-amber-200" : "bg-green-50 border-green-200"}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold text-gray-900">{r.issue}</span>
                  <Badge className={`text-xs border-0 ${r.priority === "high" ? "bg-red-100 text-red-700" : r.priority === "medium" ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"}`}>
                    {r.priority} priority
                  </Badge>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">{r.rec}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
