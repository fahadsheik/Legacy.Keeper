"use client"

import { HelpCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useToast } from '@/hooks/use-toast'

export function TutorialButton() {
  const { toast } = useToast()

  const handleStartTutorial = () => {
    toast({
      title: "Tutorial Coming Soon",
      description: "Interactive tutorials will be available in the next update.",
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="min-w-[44px] min-h-[44px] flex items-center justify-center"
          aria-label="Help and tutorials"
        >
          <HelpCircle className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleStartTutorial}>
          Start Tutorial
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => window.open('/help', '_blank')}>
          Help Center
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}