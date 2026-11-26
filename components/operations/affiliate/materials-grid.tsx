"use client";

import { useState, useMemo } from "react";
import { MaterialsFilters } from "./materials-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Download, Share2, Eye, Plus, CheckCircle2, Clock, XCircle,
  FileText, Image, Mail, Video, BookOpen, Globe, TrendingUp,
} from "lucide-react";
import type { Material, MaterialType, MaterialStatus } from "./marketing-materials-client";

const typeIcon: Record<MaterialType, React.ElementType> = {
  "Banner":         Image,
  "Email Template": Mail,
  "Social Post":    Share2,
  "Video":          Video,
  "Brochure":       BookOpen,
  "Landing Page":   Globe,
};

const statusConfig: Record<MaterialStatus, { badge: string; icon: React.ElementType }> = {
  "Approved":      { badge: "bg-green-100 text-green-700",  icon: CheckCircle2 },
  "Pending Review":{ badge: "bg-amber-100 text-amber-700",  icon: Clock },
  "Rejected":      { badge: "bg-red-100 text-red-700",      icon: XCircle },
  "Draft":         { badge: "bg-gray-100 text-gray-600",    icon: FileText },
};

interface Props { materials: Material[]; }

export function MaterialsGrid({ materials }: Props) {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const filtered = useMemo(() => {
    let list = [...materials];
    if (filterType !== "all") list = list.filter(m => m.type === filterType);
    if (filterStatus !== "all") list = list.filter(m => m.status === filterStatus);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(m => m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q) || m.tags.some(t => t.includes(q)));
    }
    return list;
  }, [materials, filterType, filterStatus, search]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-700">Approved Marketing Assets</p>
        <Button size="sm" className="gap-1.5 text-xs bg-[#0a2642] hover:bg-[#0a2642]/90">
          <Plus className="h-3.5 w-3.5" /> Upload New Material
        </Button>
      </div>

      <MaterialsFilters
        search={search} setSearch={setSearch}
        filterType={filterType} setFilterType={setFilterType}
        filterStatus={filterStatus} setFilterStatus={setFilterStatus}
        resultCount={filtered.length} totalCount={materials.length}
      />

      {filtered.length === 0 ? (
        <div className="bg-white border rounded-xl py-16 text-center text-gray-400">No materials match your filters.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(m => {
            const TypeIcon = typeIcon[m.type];
            const sCfg = statusConfig[m.status];
            const SIcon = sCfg.icon;
            return (
              <Card key={m.id} className="overflow-hidden hover:shadow-md transition-shadow">
                {/* Preview area */}
                <div className="h-28 flex items-center justify-center relative"
                  style={{ backgroundColor: m.previewColor + "20", borderBottom: `3px solid ${m.previewColor}` }}>
                  <TypeIcon className="h-10 w-10 opacity-40" style={{ color: m.previewColor }} />
                  {m.dimensions && (
                    <span className="absolute bottom-2 right-2 text-xs bg-white/80 px-1.5 py-0.5 rounded font-mono">{m.dimensions}</span>
                  )}
                  <Badge className={`absolute top-2 left-2 text-xs border-0 flex items-center gap-1 ${sCfg.badge}`}>
                    <SIcon className="h-3 w-3" />{m.status}
                  </Badge>
                </div>

                <CardContent className="p-4 space-y-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-gray-900 leading-tight">{m.title}</p>
                      <Badge variant="outline" className="text-xs shrink-0">{m.type}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{m.description}</p>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {m.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">#{tag}</span>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="bg-gray-50 rounded-lg p-1.5">
                      <p className="font-bold text-gray-900">{m.downloads}</p>
                      <p className="text-muted-foreground">Downloads</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-1.5">
                      <p className="font-bold text-gray-900">{m.usageCount}</p>
                      <p className="text-muted-foreground">Uses</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-1.5">
                      <p className={`font-bold ${m.conversionRate >= 5 ? "text-green-600" : m.conversionRate >= 3 ? "text-amber-600" : "text-gray-900"}`}>
                        {m.conversionRate > 0 ? `${m.conversionRate}%` : "—"}
                      </p>
                      <p className="text-muted-foreground">Conv.</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{m.format} · {m.fileSize}</span>
                    {m.approvedDate && <span>Approved {new Date(m.approvedDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>}
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1 h-7 text-xs gap-1">
                      <Eye className="h-3 w-3" /> Preview
                    </Button>
                    <Button size="sm" className="flex-1 h-7 text-xs gap-1 bg-[#0a2642] hover:bg-[#0a2642]/90">
                      <Download className="h-3 w-3" /> Download
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
