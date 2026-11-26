"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from "recharts";
import { TrendingUp, Download, Share2, Trophy } from "lucide-react";
import type { Material } from "./marketing-materials-client";

interface Props { materials: Material[]; }

export function MaterialsAnalytics({ materials: mats }: Props) {
  const approved = mats.filter(m => m.status === "Approved");

  // By type
  const byType = ["Banner","Email Template","Social Post","Video","Brochure","Landing Page"].map(type => {
    const items = approved.filter(m => m.type === type);
    return {
      type: type.replace(" Template","").replace(" Post",""),
      downloads: items.reduce((s, m) => s + m.downloads, 0),
      uses: items.reduce((s, m) => s + m.usageCount, 0),
      avgConv: items.length > 0 ? parseFloat((items.reduce((s, m) => s + m.conversionRate, 0) / items.length).toFixed(1)) : 0,
    };
  }).filter(d => d.downloads > 0 || d.uses > 0);

  // Radar data
  const radarData = [
    { metric: "Downloads", Banner: 85, Email: 70, Social: 60 },
    { metric: "Usage",     Banner: 75, Email: 80, Social: 65 },
    { metric: "Conv. Rate",Banner: 55, Email: 90, Social: 50 },
    { metric: "Shares",    Banner: 60, Email: 65, Social: 80 },
  ];

  // Top performers
  const topByConv    = [...approved].sort((a, b) => b.conversionRate - a.conversionRate).slice(0, 3);
  const topByDl      = [...approved].sort((a, b) => b.downloads - a.downloads).slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Downloads & Usage by Material Type</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={byType} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="type" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="downloads" name="Downloads" fill="#6366f1" radius={[3, 3, 0, 0]} />
                <Bar dataKey="uses"      name="Uses"      fill="#22c55e" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Performance Radar — Top 3 Types</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10 }} />
                <Radar name="Banner"       dataKey="Banner" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} strokeWidth={2} />
                <Radar name="Email"        dataKey="Email"  stroke="#22c55e" fill="#22c55e" fillOpacity={0.15} strokeWidth={2} />
                <Radar name="Social"       dataKey="Social" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} strokeWidth={2} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top performers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-600" /> Top by Conversion Rate
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topByConv.map((m, i) => (
              <div key={m.id} className="flex items-center gap-3 p-2.5 rounded-xl border bg-gray-50">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${i === 0 ? "bg-amber-400 text-white" : i === 1 ? "bg-gray-400 text-white" : "bg-orange-400 text-white"}`}>{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-900 truncate">{m.title}</p>
                  <Badge variant="outline" className="text-xs mt-0.5">{m.type}</Badge>
                </div>
                <span className="text-sm font-bold text-green-600 shrink-0">{m.conversionRate}%</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Download className="h-4 w-4 text-blue-600" /> Top by Downloads
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topByDl.map((m, i) => (
              <div key={m.id} className="flex items-center gap-3 p-2.5 rounded-xl border bg-gray-50">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${i === 0 ? "bg-amber-400 text-white" : i === 1 ? "bg-gray-400 text-white" : "bg-orange-400 text-white"}`}>{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-900 truncate">{m.title}</p>
                  <Badge variant="outline" className="text-xs mt-0.5">{m.type}</Badge>
                </div>
                <span className="text-sm font-bold text-blue-600 shrink-0">{m.downloads}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Full analytics table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">All Materials — Performance Summary</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-3 text-left font-semibold">Material</th>
                <th className="px-4 py-3 text-left font-semibold">Type</th>
                <th className="px-4 py-3 text-left font-semibold">Downloads</th>
                <th className="px-4 py-3 text-left font-semibold">Shares</th>
                <th className="px-4 py-3 text-left font-semibold">Uses</th>
                <th className="px-4 py-3 text-left font-semibold">Conv. Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {approved.sort((a, b) => b.conversionRate - a.conversionRate).map(m => (
                <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-xs font-semibold text-gray-900">{m.title}</p>
                    <p className="text-xs text-muted-foreground">{m.format} · {m.fileSize}</p>
                  </td>
                  <td className="px-4 py-3"><Badge variant="outline" className="text-xs">{m.type}</Badge></td>
                  <td className="px-4 py-3 text-sm font-medium">{m.downloads}</td>
                  <td className="px-4 py-3 text-sm font-medium">{m.shares}</td>
                  <td className="px-4 py-3 text-sm font-medium">{m.usageCount}</td>
                  <td className="px-4 py-3">
                    <span className={`text-sm font-bold ${m.conversionRate >= 8 ? "text-green-600" : m.conversionRate >= 4 ? "text-amber-600" : "text-gray-600"}`}>
                      {m.conversionRate > 0 ? `${m.conversionRate}%` : "—"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
