"use client"

import * as React from "react"
import { useTouchDevice } from "@/hooks/use-touch-device"
import { cn } from "@/lib/utils"

/**
 * TouchFriendlyWrapper component
 * Wraps elements that have hover-only interactions and makes them touch-friendly
 * 
 * On touch devices:
 * - Shows hidden elements immediately (no hover required)
 * - Converts hover interactions to tap interactions
 * - Ensures minimum touch target sizes
 * 
 * @example
 * ```tsx
 * <TouchFriendlyWrapper>
 *   <div className="group">
 *     <p>Content</p>
 *     <button className="opacity-0 group-hover:opacity-100">Delete</button>
 *   </div>
 * </TouchFriendlyWrapper>
 * ```
 */
export function TouchFriendlyWrapper({
  children,
  className,
  showHiddenOnTouch = true,
}: {
  children: React.ReactNode
  className?: string
  showHiddenOnTouch?: boolean
}) {
  const isTouch = useTouchDevice()

  return (
    <div
      className={cn(
        className,
        // On touch devices, show all hidden elements
        isTouch && showHiddenOnTouch && "[&_.opacity-0]:!opacity-100 [&_.group-hover\\:opacity-100]:!opacity-100"
      )}
    >
      {children}
    </div>
  )
}

/**
 * TouchFriendlyButton component
 * Button with guaranteed minimum touch target size and touch feedback
 */
export const TouchFriendlyButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    minTouchSize?: boolean
  }
>(({ className, minTouchSize = true, ...props }, ref) => {
  const isTouch = useTouchDevice()

  return (
    <button
      ref={ref}
      className={cn(
        // Minimum touch target size
        minTouchSize && "min-w-[44px] min-h-[44px]",
        // Touch feedback
        isTouch && "active:scale-95 transition-transform",
        className
      )}
      {...props}
    />
  )
})
TouchFriendlyButton.displayName = "TouchFriendlyButton"

/**
 * TouchFriendlyLink component
 * Link with guaranteed minimum touch target size
 */
export const TouchFriendlyLink = React.forwardRef<
  HTMLAnchorElement,
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    minTouchSize?: boolean
  }
>(({ className, minTouchSize = true, ...props }, ref) => {
  const isTouch = useTouchDevice()

  return (
    <a
      ref={ref}
      className={cn(
        // Minimum touch target size
        minTouchSize && "min-w-[44px] min-h-[44px] inline-flex items-center justify-center",
        // Touch feedback
        isTouch && "active:scale-95 transition-transform",
        className
      )}
      {...props}
    />
  )
})
TouchFriendlyLink.displayName = "TouchFriendlyLink"
