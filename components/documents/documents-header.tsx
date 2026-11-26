"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search, Info } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface DocumentsHeaderProps {
  onAddNew: () => void
  onSearch: (query: string) => void
  searchQuery: string
  documentsCount: number
}

export function DocumentsHeader({ onAddNew, onSearch, searchQuery, documentsCount }: DocumentsHeaderProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-start gap-3">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button className="mt-1 text-muted-foreground hover:text-foreground transition-colors flex-shrink-0">
                  <Info className="h-5 w-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-sm">
                <p className="text-sm">
                  The Documents Store is your secure digital repository for organizing and managing all types of important documents. Store personal documents like identification cards, passports, and birth certificates; government-issued documents such as tax records, licenses, and permits; educational certificates including degrees, transcripts, and professional certifications; and other essential records like insurance policies, property deeds, and legal agreements. This centralized system ensures quick access to critical documents when needed, reduces physical storage clutter, and provides a backup of important papers. You can categorize, search, and retrieve documents efficiently, making it easier to share specific documents with family members, legal advisors, or financial institutions while maintaining complete control over your sensitive information.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Documents Store ({documentsCount})</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Securely store and organize all your important documents including legal papers, certificates, and personal records in one centralized location.
            </p>
          </div>
        </div>
        <Button onClick={onAddNew}>
          <Plus className="mr-2 h-4 w-4" /> Add Docs
        </Button>
      </div>
      <div className="flex items-center justify-between">
        <div className="relative w-64">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search" className="pl-8" value={searchQuery} onChange={(e) => onSearch(e.target.value)} />
        </div>
      </div>
    </div>
  )
}
