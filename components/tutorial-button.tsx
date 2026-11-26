"use client"

import { useState } from 'react'
import { HelpCircle, RotateCcw, Settings, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { useTutorial } from '@/components/providers/tutorial-provider'
import { usePathname } from 'next/navigation'

export function TutorialButton() {
  const {
    startTutorial,
    resetTutorial,
    resetAllTutorials,
    isTutorialCompleted,
    tutorialPreferences,
    updateTutorialPreferences,
    isLoading,
  } = useTutorial()
  
  const [showSettings, setShowSettings] = useState(false)
  const pathname = usePathname()
  
  const isCompleted = isTutorialCompleted(pathname)

  if (isLoading) {
    return (
      <Button variant="ghost" size="sm" disabled>
        <HelpCircle className="h-4 w-4" />
      </Button>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="relative">
            <HelpCircle className="h-4 w-4" />
            {!isCompleted && (
              <Badge 
                variant="destructive" 
                className="absolute -top-1 -right-1 h-2 w-2 p-0 rounded-full"
              />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Tutorial Options</DropdownMenuLabel>
          <DropdownMenuSeparator />
          
          <DropdownMenuItem onClick={() => startTutorial()}>
            <Play className="mr-2 h-4 w-4" />
            Start Page Tutorial
            {isCompleted && (
              <Badge variant="secondary" className="ml-auto text-xs">
                Completed
              </Badge>
            )}
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={() => resetTutorial(pathname)}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset This Tutorial
          </DropdownMenuItem>
          
          <DropdownMenuSeparator />
          
          <Dialog open={showSettings} onOpenChange={setShowSettings}>
            <DialogTrigger asChild>
              <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                <Settings className="mr-2 h-4 w-4" />
                Tutorial Settings
              </DropdownMenuItem>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Tutorial Settings</DialogTitle>
                <DialogDescription>
                  Customize how tutorials behave across the application.
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div className="space-y-3">
                  <DropdownMenuCheckboxItem
                    checked={tutorialPreferences.auto_start}
                    onCheckedChange={(checked) =>
                      updateTutorialPreferences({ auto_start: checked })
                    }
                  >
                    Auto-start tutorials on new pages
                  </DropdownMenuCheckboxItem>
                  
                  <DropdownMenuCheckboxItem
                    checked={tutorialPreferences.show_hints}
                    onCheckedChange={(checked) =>
                      updateTutorialPreferences({ show_hints: checked })
                    }
                  >
                    Show tutorial hints and tips
                  </DropdownMenuCheckboxItem>
                  
                  <DropdownMenuCheckboxItem
                    checked={tutorialPreferences.skip_completed}
                    onCheckedChange={(checked) =>
                      updateTutorialPreferences({ skip_completed: checked })
                    }
                  >
                    Skip completed tutorials
                  </DropdownMenuCheckboxItem>
                </div>
                
                <div className="pt-4 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      resetAllTutorials()
                      setShowSettings(false)
                    }}
                    className="w-full"
                  >
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Reset All Tutorials
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}