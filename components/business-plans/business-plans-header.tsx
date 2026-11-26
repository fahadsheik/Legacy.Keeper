import { AddBusinessPlanModal } from "./add-business-plan-modal"
import { Info } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function BusinessPlansHeader() {
  return (
    <div className="flex flex-col gap-2">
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
                  Document and manage your business succession strategies, ownership transitions, and continuity plans to ensure smooth business operations for future generations.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <div>
            <h1 className="text-2xl font-bold">Business Plans</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Document and manage your business succession strategies, ownership transitions, and continuity plans to ensure smooth business operations for future generations.
            </p>
          </div>
        </div>
        <AddBusinessPlanModal />
      </div>
      <div className="mt-4">
        <h2 className="text-xl font-semibold">Business Succession and Plannings</h2>
      </div>
    </div>
  )
}
