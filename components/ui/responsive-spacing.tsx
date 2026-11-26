/**
 * Responsive Spacing Components
 * 
 * Provides responsive spacing utilities that follow mobile-first approach:
 * - Gap: gap-2 (mobile) → gap-4 (tablet) → gap-6 (desktop)
 * - Padding: p-4 (mobile) → p-6 (tablet) → p-8 (desktop)
 * - Margin: Similar progressive scaling
 * - Maintains consistent vertical rhythm
 * 
 * **Validates: Requirements 10.3, 10.5**
 */

import React from 'react';
import { cn } from '@/lib/utils';

// ============================================================================
// Type Definitions
// ============================================================================

export type SpacingSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface ResponsiveStackProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Stack content */
  children: React.ReactNode;
  /** Spacing size between items */
  spacing?: SpacingSize;
  /** Stack direction */
  direction?: 'vertical' | 'horizontal';
  /** Additional CSS classes */
  className?: string;
}

export interface ResponsiveSpacerProps {
  /** Spacing size */
  size?: SpacingSize;
  /** Additional CSS classes */
  className?: string;
}

// ============================================================================
// Responsive Stack Component
// ============================================================================

/**
 * ResponsiveStack - Responsive stack layout with progressive spacing
 * 
 * Automatically scales spacing based on viewport:
 * - xs: gap-1 → md:gap-2 → lg:gap-3
 * - sm: gap-2 → md:gap-3 → lg:gap-4
 * - md: gap-2 → md:gap-4 → lg:gap-6 (default)
 * - lg: gap-4 → md:gap-6 → lg:gap-8
 * - xl: gap-6 → md:gap-8 → lg:gap-10
 * 
 * Maintains consistent vertical rhythm across all viewport sizes.
 */
export function ResponsiveStack({
  children,
  spacing = 'md',
  direction = 'vertical',
  className,
  ...props
}: ResponsiveStackProps) {
  const spacingClasses = {
    xs: 'gap-1 md:gap-2 lg:gap-3',
    sm: 'gap-2 md:gap-3 lg:gap-4',
    md: 'gap-2 md:gap-4 lg:gap-6',
    lg: 'gap-4 md:gap-6 lg:gap-8',
    xl: 'gap-6 md:gap-8 lg:gap-10',
  };

  const directionClass = direction === 'vertical' ? 'flex-col' : 'flex-row';

  return (
    <div
      className={cn('flex', directionClass, spacingClasses[spacing], className)}
      {...props}
    >
      {children}
    </div>
  );
}

// ============================================================================
// Responsive Spacer Component
// ============================================================================

/**
 * ResponsiveSpacer - Responsive spacing element for vertical rhythm
 * 
 * Creates responsive vertical or horizontal space:
 * - xs: h-1 or w-1 → md:h-2 or w-2 → lg:h-3 or w-3
 * - sm: h-2 or w-2 → md:h-3 or w-3 → lg:h-4 or w-4
 * - md: h-2 or w-2 → md:h-4 or w-4 → lg:h-6 or w-6
 * - lg: h-4 or w-4 → md:h-6 or w-6 → lg:h-8 or w-8
 * - xl: h-6 or w-6 → md:h-8 or w-8 → lg:h-10 or w-10
 */
export function ResponsiveSpacer({
  size = 'md',
  className,
}: ResponsiveSpacerProps) {
  const spacerClasses = {
    xs: 'h-1 md:h-2 lg:h-3',
    sm: 'h-2 md:h-3 lg:h-4',
    md: 'h-2 md:h-4 lg:h-6',
    lg: 'h-4 md:h-6 lg:h-8',
    xl: 'h-6 md:h-8 lg:h-10',
  };

  return <div className={cn(spacerClasses[size], className)} />;
}

// ============================================================================
// Utility Classes (for direct className usage)
// ============================================================================

/**
 * Responsive spacing utility classes
 * 
 * Use these classes directly in className prop for responsive spacing:
 * 
 * Gap (for flex/grid containers):
 * - responsive-gap-xs: gap-1 → md:gap-2 → lg:gap-3
 * - responsive-gap-sm: gap-2 → md:gap-3 → lg:gap-4
 * - responsive-gap-md: gap-2 → md:gap-4 → lg:gap-6 (default)
 * - responsive-gap-lg: gap-4 → md:gap-6 → lg:gap-8
 * - responsive-gap-xl: gap-6 → md:gap-8 → lg:gap-10
 * 
 * Padding:
 * - responsive-p-xs: p-1 → md:p-2 → lg:p-3
 * - responsive-p-sm: p-2 → md:p-3 → lg:p-4
 * - responsive-p-md: p-4 → md:p-6 → lg:p-8 (default)
 * - responsive-p-lg: p-6 → md:p-8 → lg:p-10
 * - responsive-p-xl: p-8 → md:p-10 → lg:p-12
 * 
 * Margin:
 * - responsive-m-xs: m-1 → md:m-2 → lg:m-3
 * - responsive-m-sm: m-2 → md:m-3 → lg:m-4
 * - responsive-m-md: m-4 → md:m-6 → lg:m-8 (default)
 * - responsive-m-lg: m-6 → md:m-8 → lg:m-10
 * - responsive-m-xl: m-8 → md:m-10 → lg:m-12
 */
export const responsiveSpacingClasses = {
  // Gap
  'gap-xs': 'gap-1 md:gap-2 lg:gap-3',
  'gap-sm': 'gap-2 md:gap-3 lg:gap-4',
  'gap-md': 'gap-2 md:gap-4 lg:gap-6',
  'gap-lg': 'gap-4 md:gap-6 lg:gap-8',
  'gap-xl': 'gap-6 md:gap-8 lg:gap-10',
  
  // Padding
  'p-xs': 'p-1 md:p-2 lg:p-3',
  'p-sm': 'p-2 md:p-3 lg:p-4',
  'p-md': 'p-4 md:p-6 lg:p-8',
  'p-lg': 'p-6 md:p-8 lg:p-10',
  'p-xl': 'p-8 md:p-10 lg:p-12',
  
  // Margin
  'm-xs': 'm-1 md:m-2 lg:m-3',
  'm-sm': 'm-2 md:m-3 lg:m-4',
  'm-md': 'm-4 md:m-6 lg:m-8',
  'm-lg': 'm-6 md:m-8 lg:m-10',
  'm-xl': 'm-8 md:m-10 lg:m-12',
  
  // Vertical spacing
  'space-y-xs': 'space-y-1 md:space-y-2 lg:space-y-3',
  'space-y-sm': 'space-y-2 md:space-y-3 lg:space-y-4',
  'space-y-md': 'space-y-2 md:space-y-4 lg:space-y-6',
  'space-y-lg': 'space-y-4 md:space-y-6 lg:space-y-8',
  'space-y-xl': 'space-y-6 md:space-y-8 lg:space-y-10',
  
  // Horizontal spacing
  'space-x-xs': 'space-x-1 md:space-x-2 lg:space-x-3',
  'space-x-sm': 'space-x-2 md:space-x-3 lg:space-x-4',
  'space-x-md': 'space-x-2 md:space-x-4 lg:space-x-6',
  'space-x-lg': 'space-x-4 md:space-x-6 lg:space-x-8',
  'space-x-xl': 'space-x-6 md:space-x-8 lg:space-x-10',
} as const;

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get responsive gap class for a given size
 */
export function getResponsiveGap(size: SpacingSize = 'md'): string {
  return responsiveSpacingClasses[`gap-${size}`];
}

/**
 * Get responsive padding class for a given size
 */
export function getResponsivePadding(size: SpacingSize = 'md'): string {
  return responsiveSpacingClasses[`p-${size}`];
}

/**
 * Get responsive margin class for a given size
 */
export function getResponsiveMargin(size: SpacingSize = 'md'): string {
  return responsiveSpacingClasses[`m-${size}`];
}
