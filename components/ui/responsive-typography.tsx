/**
 * Responsive Typography Components
 * 
 * Provides responsive typography utilities that follow mobile-first approach:
 * - Base text: text-sm (mobile) → text-base (desktop)
 * - Headings: text-xl (mobile) → text-3xl (desktop)
 * - Proper line heights for readability
 * 
 * **Validates: Requirements 10.1, 10.2, 10.4, 10.5**
 */

import React from 'react';
import { cn } from '@/lib/utils';

// ============================================================================
// Type Definitions
// ============================================================================

export interface ResponsiveTextProps extends React.HTMLAttributes<HTMLElement> {
  /** Text content */
  children: React.ReactNode;
  /** HTML element to render */
  as?: 'p' | 'span' | 'div' | 'label';
  /** Text size variant */
  size?: 'xs' | 'sm' | 'base' | 'lg';
  /** Additional CSS classes */
  className?: string;
}

export interface ResponsiveHeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** Heading content */
  children: React.ReactNode;
  /** Heading level (h1-h6) */
  level: 1 | 2 | 3 | 4 | 5 | 6;
  /** Additional CSS classes */
  className?: string;
}

// ============================================================================
// Responsive Text Component
// ============================================================================

/**
 * ResponsiveText - Responsive text component with mobile-first sizing
 * 
 * Automatically scales font size based on viewport:
 * - xs: text-xs → sm:text-sm
 * - sm: text-sm → md:text-base
 * - base: text-sm → md:text-base (default)
 * - lg: text-base → md:text-lg
 * 
 * Includes proper line heights for readability across all viewport sizes.
 */
export function ResponsiveText({
  children,
  as: Component = 'p',
  size = 'base',
  className,
  ...props
}: ResponsiveTextProps) {
  const sizeClasses = {
    xs: 'text-xs sm:text-sm leading-relaxed',
    sm: 'text-sm md:text-base leading-relaxed',
    base: 'text-sm md:text-base leading-relaxed',
    lg: 'text-base md:text-lg leading-relaxed',
  };

  return (
    <Component
      className={cn(sizeClasses[size], className)}
      {...props}
    >
      {children}
    </Component>
  );
}

// ============================================================================
// Responsive Heading Component
// ============================================================================

/**
 * ResponsiveHeading - Responsive heading component with mobile-first sizing
 * 
 * Automatically scales heading size based on viewport:
 * - h1: text-2xl → md:text-4xl → lg:text-5xl
 * - h2: text-xl → md:text-3xl → lg:text-4xl
 * - h3: text-lg → md:text-2xl → lg:text-3xl
 * - h4: text-base → md:text-xl → lg:text-2xl
 * - h5: text-sm → md:text-lg → lg:text-xl
 * - h6: text-sm → md:text-base → lg:text-lg
 * 
 * Includes proper line heights and font weights for hierarchy.
 */
export function ResponsiveHeading({
  children,
  level,
  className,
  ...props
}: ResponsiveHeadingProps) {
  const Component = `h${level}` as keyof JSX.IntrinsicElements;

  const headingClasses = {
    1: 'text-2xl md:text-4xl lg:text-5xl font-bold leading-tight tracking-tight',
    2: 'text-xl md:text-3xl lg:text-4xl font-bold leading-tight',
    3: 'text-lg md:text-2xl lg:text-3xl font-semibold leading-snug',
    4: 'text-base md:text-xl lg:text-2xl font-semibold leading-snug',
    5: 'text-sm md:text-lg lg:text-xl font-medium leading-normal',
    6: 'text-sm md:text-base lg:text-lg font-medium leading-normal',
  };

  return (
    <Component
      className={cn(headingClasses[level], className)}
      {...props}
    >
      {children}
    </Component>
  );
}

// ============================================================================
// Utility Classes (for direct className usage)
// ============================================================================

/**
 * Responsive typography utility classes
 * 
 * Use these classes directly in className prop for responsive typography:
 * 
 * Text sizes:
 * - responsive-text-xs: text-xs → sm:text-sm
 * - responsive-text-sm: text-sm → md:text-base
 * - responsive-text-base: text-sm → md:text-base (default body text)
 * - responsive-text-lg: text-base → md:text-lg
 * 
 * Headings:
 * - responsive-h1: text-2xl → md:text-4xl → lg:text-5xl
 * - responsive-h2: text-xl → md:text-3xl → lg:text-4xl
 * - responsive-h3: text-lg → md:text-2xl → lg:text-3xl
 * - responsive-h4: text-base → md:text-xl → lg:text-2xl
 * - responsive-h5: text-sm → md:text-lg → lg:text-xl
 * - responsive-h6: text-sm → md:text-base → lg:text-lg
 */
export const responsiveTypographyClasses = {
  // Text sizes
  'text-xs': 'text-xs sm:text-sm leading-relaxed',
  'text-sm': 'text-sm md:text-base leading-relaxed',
  'text-base': 'text-sm md:text-base leading-relaxed',
  'text-lg': 'text-base md:text-lg leading-relaxed',
  
  // Headings
  h1: 'text-2xl md:text-4xl lg:text-5xl font-bold leading-tight tracking-tight',
  h2: 'text-xl md:text-3xl lg:text-4xl font-bold leading-tight',
  h3: 'text-lg md:text-2xl lg:text-3xl font-semibold leading-snug',
  h4: 'text-base md:text-xl lg:text-2xl font-semibold leading-snug',
  h5: 'text-sm md:text-lg lg:text-xl font-medium leading-normal',
  h6: 'text-sm md:text-base lg:text-lg font-medium leading-normal',
} as const;
