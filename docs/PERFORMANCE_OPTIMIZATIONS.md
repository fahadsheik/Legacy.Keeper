# Performance Optimizations

This document describes the performance optimizations implemented for the responsive design specification (Task 21).

## Overview

The performance optimizations focus on three key areas:
1. **Lazy Loading** - Loading below-the-fold components on demand
2. **Skeleton Loading States** - Providing visual feedback during async operations
3. **Critical CSS & Layout Shift Prevention** - Optimizing initial render and preventing CLS

## Performance Targets

- **LCP (Largest Contentful Paint)**: < 2.5s
- **FID (First Input Delay)**: < 100ms
- **CLS (Cumulative Layout Shift)**: < 0.1 on mobile devices

## 1. Lazy Loading (Task 21.1)

### Dashboard Widgets

The dashboard page now lazy loads below-the-fold components:

**File**: `app/dashboard/page.tsx`

```typescript
// Lazy load below-the-fold components
const FinancialChart = lazy(() => import("@/components/dashboard/financial-chart").then(mod => ({ default: mod.FinancialChart })))
const TransactionsTable = lazy(() => import("@/components/dashboard/transactions-table").then(mod => ({ default: mod.TransactionsTable })))
```

**Benefits**:
- Reduces initial bundle size
- Faster Time to Interactive (TTI)
- Components load only when needed

### Landing Page Sections

The landing page lazy loads sections below the hero:

**File**: `app/landing/page.tsx`

```typescript
// Hero section loads immediately (above the fold)
<HeroSection />

// Below-the-fold sections are lazy loaded
<Suspense fallback={<SectionLoadingSkeleton />}>
  <Features />
</Suspense>

<Suspense fallback={<SectionLoadingSkeleton />}>
  <Pricing />
</Suspense>

<Suspense fallback={<SectionLoadingSkeleton />}>
  <FAQ />
</Suspense>
```

**Benefits**:
- Hero section renders immediately
- Below-the-fold content loads progressively
- Improved perceived performance

## 2. Skeleton Loading States (Task 21.2)

### Available Skeleton Components

**File**: `components/ui/loading-states.tsx`

- `PageLoadingSkeleton` - Generic page loading state
- `TableLoadingSkeleton` - Data table loading state
- `CardGridLoadingSkeleton` - Card grid loading state
- `FormLoadingSkeleton` - Form loading state
- `ChartLoadingSkeleton` - Chart loading state
- `NavigationLoadingSkeleton` - Navigation loading state
- `ListLoadingSkeleton` - List loading state

### Implementation

Skeleton loading states are applied to all data tables and cards:

**Dashboard Page**:
```typescript
<Suspense fallback={<ChartLoadingSkeleton />}>
  <FinancialChart transactionsData={transactionsData || []} />
</Suspense>

<Suspense fallback={<TableLoadingSkeleton rows={5} columns={4} />}>
  <TransactionsTable transactions={transactionsData || []} />
</Suspense>
```

**Insurance Page**:
```typescript
<Suspense fallback={<TableLoadingSkeleton rows={5} columns={5} />}>
  <InsuranceTable currentPage={page} insuranceType={insuranceType} searchQuery={searchQuery} userId={userId} />
</Suspense>
```

**Health Records Page**:
```typescript
<Suspense fallback={<TableLoadingSkeleton rows={5} columns={4} />}>
  {success && healthRecords && healthRecords.length > 0 ? (
    <HealthRecordsTable healthRecords={healthRecords as any} />
  ) : (
    <EmptyState />
  )}
</Suspense>
```

**Business Plans Page**:
```typescript
<Suspense fallback={<TableLoadingSkeleton rows={5} columns={4} />}>
  <BusinessPlansData userId={user.id} currentRole={currentRole} />
</Suspense>
```

**Benefits**:
- Users see immediate visual feedback
- Reduces perceived loading time
- Prevents layout shift during loading
- Improves user experience

## 3. Critical CSS & Layout Shift Prevention (Task 21.4)

### Critical CSS Inline

**File**: `lib/performance/critical-css.ts`

Critical CSS is inlined in the document head for faster initial render:

```typescript
export const criticalCSS = `
  /* Layout structure - prevents layout shift */
  .dashboard-layout {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  /* Top bar - fixed positioning to prevent shift */
  .top-bar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 64px;
    z-index: 50;
  }

  /* Summary cards - reserve space to prevent shift */
  .summary-card {
    min-height: 128px;
  }

  /* Chart container - reserve space to prevent shift */
  .financial-chart {
    min-height: 384px;
  }

  /* Table container - reserve space to prevent shift */
  .recent-transactions {
    min-height: 320px;
  }
`
```

**File**: `components/performance/critical-css-inline.tsx`

```typescript
export function CriticalCSSInline() {
  const criticalCSS = getCriticalCSS()
  return (
    <style
      dangerouslySetInnerHTML={{ __html: criticalCSS }}
      data-critical-css="true"
    />
  )
}
```

**Integration**: Added to `app/layout.tsx`:

```typescript
<head>
  {/* Inline critical CSS for faster initial render */}
  <CriticalCSSInline />
  {/* ... other head elements */}
</head>
```

**Benefits**:
- Eliminates render-blocking CSS for above-the-fold content
- Reduces First Contentful Paint (FCP) time
- Improves Largest Contentful Paint (LCP) time
- Prevents flash of unstyled content (FOUC)

### Space Reservation

**File**: `components/performance/space-reserved.tsx`

The `SpaceReserved` component reserves space for async content to prevent layout shifts:

```typescript
<SpaceReserved minHeight="384px" className="rounded-lg border bg-white p-4 sm:p-6">
  <Suspense fallback={<ChartLoadingSkeleton />}>
    <FinancialChart transactionsData={transactionsData || []} />
  </Suspense>
</SpaceReserved>
```

**Preset Components**:
- `SpaceReservedPresets.SummaryCards` - For summary card grids (128px min-height)
- `SpaceReservedPresets.Chart` - For charts (384px min-height, 16/9 aspect ratio)
- `SpaceReservedPresets.Table` - For tables (320px min-height)
- `SpaceReservedPresets.CardGrid` - For card grids (256px min-height)
- `SpaceReservedPresets.Hero` - For hero sections (400px min-height)
- `SpaceReservedPresets.Image` - For images (custom aspect ratio)

**Benefits**:
- Prevents Cumulative Layout Shift (CLS)
- Maintains consistent layout during loading
- Improves Core Web Vitals scores
- Better user experience

### Space Reservation Utilities

**File**: `lib/performance/critical-css.ts`

```typescript
export const spaceReservation = {
  summaryCards: { minHeight: '128px', aspectRatio: 'auto' },
  chart: { minHeight: '384px', aspectRatio: '16/9' },
  table: { minHeight: '320px' },
  cardGrid: { minHeight: '256px' },
  hero: { minHeight: '400px' },
  image: (aspectRatio: string = '16/9') => ({
    aspectRatio,
    backgroundColor: 'hsl(210 40% 96.1%)',
  }),
}
```

## Implementation Summary

### Files Modified

1. **Dashboard Page** (`app/dashboard/page.tsx`)
   - Added lazy loading for FinancialChart and TransactionsTable
   - Added skeleton loading states
   - Added space reservation for chart and table sections

2. **Landing Page** (`app/landing/page.tsx`)
   - Added lazy loading for Features, Pricing, and FAQ sections
   - Added skeleton loading states

3. **Insurance Page** (`app/dashboard/insurance/page.tsx`)
   - Added TableLoadingSkeleton for insurance table

4. **Health Records Page** (`app/dashboard/health-records/page.tsx`)
   - Added TableLoadingSkeleton for health records table

5. **Business Plans Page** (`app/dashboard/business-plans/page.tsx`)
   - Refactored to use Suspense with TableLoadingSkeleton

6. **Root Layout** (`app/layout.tsx`)
   - Added CriticalCSSInline component

### Files Created

1. **Critical CSS Utilities** (`lib/performance/critical-css.ts`)
   - Critical CSS definitions
   - Space reservation utilities
   - Performance hints

2. **Critical CSS Inline Component** (`components/performance/critical-css-inline.tsx`)
   - Inlines critical CSS in document head

3. **Space Reserved Component** (`components/performance/space-reserved.tsx`)
   - Component for reserving space to prevent CLS
   - Preset components for common use cases

4. **Tests**
   - `lib/performance/critical-css.test.ts` - Tests for critical CSS utilities
   - `components/performance/space-reserved.test.tsx` - Tests for SpaceReserved component

## Testing

All performance optimization code is tested:

```bash
# Run critical CSS tests
npm test -- lib/performance/critical-css.test.ts --run

# Run space reserved component tests
npm test -- components/performance/space-reserved.test.tsx --run
```

**Test Results**:
- ✅ 14 tests passed for critical CSS utilities
- ✅ 13 tests passed for SpaceReserved component

## Best Practices

### When to Use Lazy Loading

✅ **Use for**:
- Below-the-fold components
- Large components (charts, tables, complex forms)
- Components with heavy dependencies
- Modal/dialog content
- Tab content that's not initially visible

❌ **Don't use for**:
- Above-the-fold content
- Critical navigation elements
- Small, lightweight components
- Content needed for SEO

### When to Use Skeleton Loading

✅ **Use for**:
- Data tables
- Card grids
- Charts and graphs
- Lists
- Forms with async data
- Any async content that takes > 200ms to load

❌ **Don't use for**:
- Instant operations (< 100ms)
- Error states
- Empty states

### When to Use Space Reservation

✅ **Use for**:
- Any async content that affects layout
- Images without fixed dimensions
- Charts and graphs
- Data tables
- Card grids
- Any component that could cause layout shift

❌ **Don't use for**:
- Static content
- Content with fixed dimensions
- Content that doesn't affect layout

## Performance Monitoring

To monitor the effectiveness of these optimizations:

1. **Use Chrome DevTools**:
   - Performance tab to measure LCP, FID, CLS
   - Network tab to verify lazy loading
   - Coverage tab to check unused CSS

2. **Use Lighthouse**:
   ```bash
   npx lighthouse http://localhost:3000 --view
   ```

3. **Use Web Vitals**:
   - Monitor Core Web Vitals in production
   - Track LCP, FID, CLS metrics
   - Set up alerts for regressions

## Future Improvements

1. **Image Optimization**:
   - Implement responsive images with srcset
   - Use next/image for automatic optimization
   - Add blur placeholders for images

2. **Code Splitting**:
   - Split vendor bundles
   - Route-based code splitting
   - Component-based code splitting

3. **Caching**:
   - Implement service worker for offline support
   - Cache API responses
   - Use stale-while-revalidate strategy

4. **Prefetching**:
   - Prefetch next page on hover
   - Prefetch critical resources
   - Use resource hints (preload, prefetch, preconnect)

## References

- [Web Vitals](https://web.dev/vitals/)
- [Optimize LCP](https://web.dev/optimize-lcp/)
- [Optimize FID](https://web.dev/optimize-fid/)
- [Optimize CLS](https://web.dev/optimize-cls/)
- [React Lazy Loading](https://react.dev/reference/react/lazy)
- [Next.js Performance](https://nextjs.org/docs/app/building-your-application/optimizing)
