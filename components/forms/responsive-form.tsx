import * as React from "react"
import { cn } from "@/lib/utils"

interface ResponsiveFormProps {
  children: React.ReactNode;
  layout?: 'single' | 'double' | 'auto';
  className?: string;
}

/**
 * ResponsiveForm component provides responsive form layouts
 * - single: Always single column
 * - double: Single column on mobile, two columns on tablet/desktop (md:grid-cols-2)
 * - auto: Intelligent layout based on field types (default: double)
 * 
 * Validates: Requirements 5.1, 5.2
 */
const ResponsiveForm = React.forwardRef<HTMLDivElement, ResponsiveFormProps>(
  ({ children, layout = 'auto', className, ...props }, ref) => {
    const layoutClasses = {
      single: 'flex flex-col gap-4',
      double: 'grid grid-cols-1 md:grid-cols-2 gap-4',
      auto: 'grid grid-cols-1 md:grid-cols-2 gap-4'
    };

    return (
      <div
        ref={ref}
        className={cn(layoutClasses[layout], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

ResponsiveForm.displayName = "ResponsiveForm";

export { ResponsiveForm };
