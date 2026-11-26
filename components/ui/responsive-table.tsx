"use client";

import * as React from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

/**
 * Column definition for ResponsiveTable
 */
export interface ColumnDef<T> {
  /** Unique identifier for the column */
  id: string;
  /** Column header label */
  header: string;
  /** Function to render cell content */
  cell: (item: T) => React.ReactNode;
  /** Whether this column is essential (shown on mobile) */
  essential?: boolean;
  /** Custom className for the column */
  className?: string;
}

/**
 * Props for ResponsiveTable component
 */
export interface ResponsiveTableProps<T> {
  /** Array of data items to display */
  data: T[];
  /** Column definitions */
  columns: ColumnDef<T>[];
  /** Custom mobile card renderer (optional) */
  mobileCardRenderer?: (item: T, index: number) => React.ReactNode;
  /** IDs of essential columns to show on mobile (if not using custom renderer) */
  essentialColumns?: string[];
  /** Custom className for the table container */
  className?: string;
  /** Custom className for mobile cards */
  mobileCardClassName?: string;
  /** Enable expand/detail view for hidden columns on mobile */
  enableExpand?: boolean;
  /** Custom key extractor function */
  keyExtractor?: (item: T, index: number) => string;
}

/**
 * ResponsiveTable component that transforms between table and card layouts
 * based on viewport size.
 * 
 * - Mobile (< 768px): Card-based layout with essential columns or custom renderer
 * - Tablet/Desktop (>= 768px): Standard table with horizontal scroll indicators
 * 
 * Validates: Requirements 4.1, 4.2, 4.3, 4.4, 11.3, 12.4
 */
export function ResponsiveTable<T>({
  data,
  columns,
  mobileCardRenderer,
  essentialColumns,
  className,
  mobileCardClassName,
  enableExpand = true,
  keyExtractor = (_, index) => index.toString(),
}: ResponsiveTableProps<T>) {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const [expandedRows, setExpandedRows] = React.useState<Set<string>>(new Set());
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const [showLeftShadow, setShowLeftShadow] = React.useState(false);
  const [showRightShadow, setShowRightShadow] = React.useState(false);

  // Determine essential columns
  const essentialCols = React.useMemo(() => {
    if (essentialColumns) {
      return columns.filter((col) => essentialColumns.includes(col.id));
    }
    return columns.filter((col) => col.essential);
  }, [columns, essentialColumns]);

  const hiddenCols = React.useMemo(() => {
    if (!enableExpand) return [];
    const essentialIds = essentialCols.map((col) => col.id);
    return columns.filter((col) => !essentialIds.includes(col.id));
  }, [columns, essentialCols, enableExpand]);

  // Handle scroll indicators for horizontal scroll
  const updateScrollIndicators = React.useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const { scrollLeft, scrollWidth, clientWidth } = container;
    setShowLeftShadow(scrollLeft > 0);
    setShowRightShadow(scrollLeft < scrollWidth - clientWidth - 1);
  }, []);

  React.useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || isMobile) return;

    updateScrollIndicators();
    container.addEventListener("scroll", updateScrollIndicators);
    window.addEventListener("resize", updateScrollIndicators);

    return () => {
      container.removeEventListener("scroll", updateScrollIndicators);
      window.removeEventListener("resize", updateScrollIndicators);
    };
  }, [isMobile, updateScrollIndicators]);

  const toggleRowExpansion = (key: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  // Mobile card view
  if (isMobile) {
    return (
      <div className={cn("space-y-4", className)}>
        {data.map((item, index) => {
          const key = keyExtractor(item, index);
          const isExpanded = expandedRows.has(key);

          // Use custom renderer if provided
          if (mobileCardRenderer) {
            return (
              <Card key={key} className={mobileCardClassName}>
                <CardContent className="p-4">
                  {mobileCardRenderer(item, index)}
                </CardContent>
              </Card>
            );
          }

          // Default card renderer with essential columns
          return (
            <Card key={key} className={mobileCardClassName}>
              <CardContent className="p-4">
                <div className="space-y-3">
                  {/* Essential columns */}
                  {essentialCols.map((col) => (
                    <div key={col.id} className="flex flex-col space-y-1">
                      <span className="text-sm font-medium text-muted-foreground">
                        {col.header}
                      </span>
                      <div className={cn("text-sm", col.className)}>
                        {col.cell(item)}
                      </div>
                    </div>
                  ))}

                  {/* Expand button for hidden columns */}
                  {enableExpand && hiddenCols.length > 0 && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleRowExpansion(key)}
                        className="w-full justify-between h-11 mt-2"
                      >
                        <span className="text-sm">
                          {isExpanded ? "Show less" : "Show more details"}
                        </span>
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </Button>

                      {/* Hidden columns (expanded view) */}
                      {isExpanded && (
                        <div className="space-y-3 pt-2 border-t">
                          {hiddenCols.map((col) => (
                            <div key={col.id} className="flex flex-col space-y-1">
                              <span className="text-sm font-medium text-muted-foreground">
                                {col.header}
                              </span>
                              <div className={cn("text-sm", col.className)}>
                                {col.cell(item)}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  }

  // Desktop/tablet table view with scroll indicators
  return (
    <div className={cn("relative", className)}>
      {/* Left scroll shadow */}
      {showLeftShadow && (
        <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-background to-transparent pointer-events-none z-10" />
      )}

      {/* Scrollable table container */}
      <div
        ref={scrollContainerRef}
        className="overflow-x-auto"
      >
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead key={col.id} className={col.className}>
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  No data available
                </TableCell>
              </TableRow>
            ) : (
              data.map((item, index) => (
                <TableRow key={keyExtractor(item, index)}>
                  {columns.map((col) => (
                    <TableCell key={col.id} className={col.className}>
                      {col.cell(item)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Right scroll shadow */}
      {showRightShadow && (
        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-background to-transparent pointer-events-none z-10" />
      )}
    </div>
  );
}
