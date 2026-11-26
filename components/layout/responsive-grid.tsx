import React from 'react';
import { cn } from '@/lib/utils';

interface ResponsiveGridProps {
  children: React.ReactNode;
  cols?: {
    mobile?: 1 | 2;
    tablet?: 2 | 3;
    desktop?: 2 | 3 | 4;
  };
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

const gapClasses = {
  sm: 'gap-2',
  md: 'gap-2 md:gap-4 lg:gap-6',
  lg: 'gap-4 md:gap-6 lg:gap-8'
};

export function ResponsiveGrid({
  children,
  cols = { mobile: 1, tablet: 2, desktop: 3 },
  gap = 'md',
  className
}: ResponsiveGridProps) {
  const { mobile = 1, tablet = 2, desktop = 3 } = cols;

  // Build column classes based on breakpoints
  const mobileColClass = `grid-cols-${mobile}`;
  const tabletColClass = `md:grid-cols-${tablet}`;
  const desktopColClass = `lg:grid-cols-${desktop}`;

  return (
    <div
      className={cn(
        'grid',
        mobileColClass,
        tabletColClass,
        desktopColClass,
        gapClasses[gap],
        className
      )}
    >
      {children}
    </div>
  );
}
