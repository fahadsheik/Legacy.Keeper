/**
 * SpaceReserved Component
 * 
 * Reserves space for async content to prevent Cumulative Layout Shift (CLS).
 * This component wraps async content and maintains a minimum height/aspect ratio
 * while the content is loading.
 * 
 * Usage:
 * ```tsx
 * <SpaceReserved minHeight="384px" aspectRatio="16/9">
 *   <Suspense fallback={<Skeleton />}>
 *     <AsyncComponent />
 *   </Suspense>
 * </SpaceReserved>
 * ```
 */

import { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface SpaceReservedProps {
  children: ReactNode
  minHeight?: string
  aspectRatio?: string
  className?: string
  style?: CSSProperties
}

export function SpaceReserved({
  children,
  minHeight,
  aspectRatio,
  className,
  style,
}: SpaceReservedProps) {
  const reservedStyle: CSSProperties = {
    ...style,
    ...(minHeight && { minHeight }),
    ...(aspectRatio && { aspectRatio }),
  }

  return (
    <div className={cn('space-reserved', className)} style={reservedStyle}>
      {children}
    </div>
  )
}

/**
 * Preset space reservations for common components
 */
export const SpaceReservedPresets = {
  /**
   * Reserve space for summary cards (3-column grid)
   */
  SummaryCards: ({ children }: { children: ReactNode }) => (
    <SpaceReserved minHeight="128px" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-4 lg:gap-6">
      {children}
    </SpaceReserved>
  ),

  /**
   * Reserve space for financial chart
   */
  Chart: ({ children }: { children: ReactNode }) => (
    <SpaceReserved minHeight="384px" className="rounded-lg border bg-white p-4 sm:p-6">
      {children}
    </SpaceReserved>
  ),

  /**
   * Reserve space for data table
   */
  Table: ({ children }: { children: ReactNode }) => (
    <SpaceReserved minHeight="320px" className="rounded-lg border bg-white">
      {children}
    </SpaceReserved>
  ),

  /**
   * Reserve space for card grid
   */
  CardGrid: ({ children }: { children: ReactNode }) => (
    <SpaceReserved minHeight="256px" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {children}
    </SpaceReserved>
  ),

  /**
   * Reserve space for hero section
   */
  Hero: ({ children }: { children: ReactNode }) => (
    <SpaceReserved minHeight="400px" className="w-full">
      {children}
    </SpaceReserved>
  ),

  /**
   * Reserve space for image with aspect ratio
   */
  Image: ({ children, aspectRatio = '16/9' }: { children: ReactNode; aspectRatio?: string }) => (
    <SpaceReserved aspectRatio={aspectRatio} className="w-full bg-muted">
      {children}
    </SpaceReserved>
  ),
}
