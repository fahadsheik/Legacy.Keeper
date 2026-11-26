"use client"

import { Info } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface PageHeaderWithInfoProps {
  title: string
  description: string
}

export function PageHeaderWithInfo({ title, description }: PageHeaderWithInfoProps) {
  return (
    <div className="flex items-start gap-3">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button className="mt-1 text-muted-foreground hover:text-foreground transition-colors flex-shrink-0">
              <Info className="h-5 w-5" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right" className="max-w-sm">
            <p className="text-sm">{description}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <div className="flex-1">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-muted-foreground mt-1">{description}</p>
      </div>
    </div>
  )
}
