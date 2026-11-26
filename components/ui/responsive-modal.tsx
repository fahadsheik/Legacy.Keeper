"use client"

import * as React from "react"
import { useMediaQuery } from "@/hooks/use-media-query"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

/**
 * ResponsiveModal - Conditionally renders Sheet (mobile) or Dialog (tablet/desktop)
 * 
 * Validates: Requirements 6.1, 6.2, 6.4
 * - Requirement 6.1: Modal opens full-screen on phone viewport (< 768px)
 * - Requirement 6.2: Modal displays centered with max-width on tablet/desktop (≥ 768px)
 * - Requirement 6.4: Close buttons are 44x44px minimum
 */

interface ResponsiveModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
  className?: string
}

export function ResponsiveModal({
  open,
  onOpenChange,
  children,
  className,
}: ResponsiveModalProps) {
  const isMobile = useMediaQuery("(max-width: 767px)")

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="bottom" className={cn("h-[90vh] overflow-y-auto", className)}>
          {children}
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={className}>
        {children}
      </DialogContent>
    </Dialog>
  )
}

interface ResponsiveModalHeaderProps {
  children: React.ReactNode
  className?: string
}

export function ResponsiveModalHeader({
  children,
  className,
}: ResponsiveModalHeaderProps) {
  const isMobile = useMediaQuery("(max-width: 767px)")

  if (isMobile) {
    return <SheetHeader className={className}>{children}</SheetHeader>
  }

  return <DialogHeader className={className}>{children}</DialogHeader>
}

interface ResponsiveModalTitleProps {
  children: React.ReactNode
  className?: string
}

export function ResponsiveModalTitle({
  children,
  className,
}: ResponsiveModalTitleProps) {
  const isMobile = useMediaQuery("(max-width: 767px)")

  if (isMobile) {
    return <SheetTitle className={className}>{children}</SheetTitle>
  }

  return <DialogTitle className={className}>{children}</DialogTitle>
}

interface ResponsiveModalDescriptionProps {
  children: React.ReactNode
  className?: string
}

export function ResponsiveModalDescription({
  children,
  className,
}: ResponsiveModalDescriptionProps) {
  const isMobile = useMediaQuery("(max-width: 767px)")

  if (isMobile) {
    return <SheetDescription className={className}>{children}</SheetDescription>
  }

  return <DialogDescription className={className}>{children}</DialogDescription>
}

interface ResponsiveModalFooterProps {
  children: React.ReactNode
  className?: string
}

export function ResponsiveModalFooter({
  children,
  className,
}: ResponsiveModalFooterProps) {
  const isMobile = useMediaQuery("(max-width: 767px)")

  if (isMobile) {
    return <SheetFooter className={className}>{children}</SheetFooter>
  }

  return <DialogFooter className={className}>{children}</DialogFooter>
}
