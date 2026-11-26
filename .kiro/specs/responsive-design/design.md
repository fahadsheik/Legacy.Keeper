# Design Document: Responsive Design Implementation

## Overview

This design document outlines the comprehensive implementation of responsive design across all application pages to support phone (390px-430px), tablet (768px-1024px), and desktop (1024px+) viewports. The application is built with Next.js 15, React 19, Tailwind CSS, and Radix UI components.

### Current State

The application currently has:
- Basic responsive navigation with hamburger menu implementation in `app/dashboard/layout.tsx`
- Tailwind CSS configured with standard breakpoints (sm: 640px, md: 768px, lg: 1024px, xl: 1280px, 2xl: 1536px)
- Radix UI components (Dialog, Sheet, Drawer, Table, Form components)
- Sidebar component with mobile overlay support
- Top bar with responsive padding and element visibility

### Goals

1. Ensure all pages are fully responsive across phone, tablet, and desktop viewports
2. Optimize touch interactions for mobile and tablet devices
3. Implement appropriate layout transformations (grid columns, stacking, spacing)
4. Ensure modals, dialogs, and overlays work properly on all screen sizes
5. Maintain performance on mobile devices through lazy loading and optimization
6. Support both portrait and landscape orientations
7. Meet WCAG AA accessibility standards on all viewport sizes

### Design Principles

- **Mobile-first approach**: Design for smallest screens first, then enhance for larger screens
- **Progressive enhancement**: Core functionality works on all devices, enhanced features on capable devices
- **Touch-friendly**: Minimum 44x44px touch targets with adequate spacing
- **Performance-conscious**: Lazy load below-the-fold content, optimize images
- **Consistent patterns**: Reusable responsive patterns across all pages

## Architecture

### Responsive Breakpoint Strategy

The application will use Tailwind's default breakpoints with the following viewport targeting:

- **Phone (< 768px)**: Mobile-first base styles, single column layouts, full-width components
- **Tablet (768px - 1024px)**: `md:` prefix, 2-column grids, collapsible sidebar overlay
- **Desktop (≥ 1024px)**: `lg:` prefix, 3-column grids, fixed sidebar, expanded layouts

### Component Hierarchy

```
App Layout
├── Navigation System
│   ├── TopBar (fixed, responsive)
│   ├── Sidebar (responsive: hidden → overlay → fixed)
│   └── MobileMenu (hamburger + overlay)
├── Page Layouts
│   ├── Dashboard Pages (responsive grids)
│   ├── Landing Pages (responsive marketing layouts)
│   ├── Auth Pages (centered, constrained forms)
│   └── Operations/Admin Pages (responsive data tables)
└── Shared Components
    ├── Modals/Dialogs (full-screen → centered)
    ├── Data Tables (card view → table view)
    ├── Forms (stacked → multi-column)
    └── Cards (full-width → grid)
```

### Responsive Patterns

#### Pattern 1: Navigation Transformation
- **Phone**: Hamburger menu → Full-screen sidebar overlay
- **Tablet**: Hamburger menu → Sidebar overlay with backdrop
- **Desktop**: Fixed sidebar always visible

#### Pattern 2: Grid Layouts
- **Phone**: `grid-cols-1` (single column)
- **Tablet**: `md:grid-cols-2` (two columns)
- **Desktop**: `lg:grid-cols-3` (three columns)

#### Pattern 3: Modal Behavior
- **Phone**: Full-screen overlay or bottom sheet
- **Tablet/Desktop**: Centered dialog with max-width

#### Pattern 4: Table Transformation
- **Phone**: Card-based layout with essential data
- **Tablet/Desktop**: Standard table with horizontal scroll if needed

#### Pattern 5: Form Layouts
- **Phone**: Stacked fields, full-width buttons
- **Tablet/Desktop**: Multi-column grids, auto-width buttons

## Components and Interfaces

### 1. Navigation Components

#### TopBar Component
**Location**: `components/dashboard/top-bar.tsx`

**Current Implementation**: Already responsive with:
- Mobile menu button (visible < md)
- Responsive padding (`px-2 sm:px-4`)
- Conditional element visibility (logo text hidden on small screens)
- Responsive role pill and user dropdown

**Enhancements Needed**:
- Ensure all touch targets are minimum 44x44px
- Test dropdown menus on touch devices
- Verify notification dropdown responsiveness

#### Sidebar Component
**Location**: `components/dashboard/sidebar.tsx`

**Current Implementation**: Already responsive with:
- Hidden on mobile (`-translate-x-full md:translate-x-0`)
- Overlay mode with backdrop
- Close button for mobile

**Enhancements Needed**:
- Ensure touch targets for all navigation links are 44x44px
- Add swipe-to-close gesture for mobile
- Test scrolling behavior on long navigation lists

#### MobileMenuOverlay Component
**New Component**: `components/dashboard/mobile-menu-overlay.tsx`

**Purpose**: Backdrop overlay for mobile sidebar

**Interface**:
```typescript
interface MobileMenuOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}
```

### 2. Layout Components

#### ResponsiveContainer Component
**New Component**: `components/layout/responsive-container.tsx`

**Purpose**: Wrapper for consistent responsive padding and max-width

**Interface**:
```typescript
interface ResponsiveContainerProps {
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}
```

**Implementation**:
```typescript
const paddingClasses = {
  none: '',
  sm: 'p-4',
  md: 'p-4 sm:p-6',
  lg: 'p-4 sm:p-6 lg:p-8'
};

const maxWidthClasses = {
  sm: 'max-w-2xl',
  md: 'max-w-4xl',
  lg: 'max-w-6xl',
  xl: 'max-w-7xl',
  full: 'max-w-full'
};
```

#### ResponsiveGrid Component
**New Component**: `components/layout/responsive-grid.tsx`

**Purpose**: Reusable grid with responsive column counts

**Interface**:
```typescript
interface ResponsiveGridProps {
  children: React.ReactNode;
  cols?: {
    mobile?: 1 | 2;
    tablet?: 2 | 3;
    desktop?: 2 | 3 | 4;
  };
  gap?: 'sm' | 'md' | 'lg';
}
```

### 3. Data Display Components

#### ResponsiveTable Component
**New Component**: `components/ui/responsive-table.tsx`

**Purpose**: Table that transforms to card layout on mobile

**Interface**:
```typescript
interface ResponsiveTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  mobileCardRenderer?: (item: T) => React.ReactNode;
  essentialColumns?: string[]; // Column IDs to show on mobile
}
```

**Behavior**:
- **Phone**: Render as cards using `mobileCardRenderer` or show only essential columns
- **Tablet/Desktop**: Standard table with horizontal scroll if needed

#### ResponsiveCard Component
**Enhancement**: Extend existing `components/ui/card.tsx`

**Responsive Classes**:
```typescript
// Base card with responsive padding
<Card className="p-4 sm:p-6">
  <CardHeader className="p-0 pb-4">
    <CardTitle className="text-lg sm:text-xl">
  </CardHeader>
  <CardContent className="p-0">
</Card>
```

### 4. Form Components

#### ResponsiveForm Component
**New Component**: `components/forms/responsive-form.tsx`

**Purpose**: Form wrapper with responsive field layouts

**Interface**:
```typescript
interface ResponsiveFormProps {
  children: React.ReactNode;
  layout?: 'single' | 'double' | 'auto';
}
```

**Layout Classes**:
- `single`: Always single column
- `double`: `grid grid-cols-1 md:grid-cols-2 gap-4`
- `auto`: Intelligent layout based on field types

#### FormField Enhancements
**Enhancement**: Ensure all form fields meet touch target requirements

**Minimum Dimensions**:
- Input height: `h-11` (44px)
- Button height: `h-11` (44px)
- Checkbox/Radio: `h-5 w-5` (20px) with larger touch area via padding

### 5. Modal and Dialog Components

#### ResponsiveDialog Component
**Enhancement**: Extend existing `components/ui/dialog.tsx`

**Responsive Behavior**:
```typescript
<DialogContent className="
  w-full h-full sm:h-auto
  sm:max-w-lg sm:rounded-lg
  p-4 sm:p-6
  max-h-[100vh] sm:max-h-[90vh]
  overflow-y-auto
">
```

#### ResponsiveSheet Component
**Enhancement**: Use existing `components/ui/sheet.tsx` for mobile-specific overlays

**Usage Pattern**:
- Use Sheet for mobile (full-screen or bottom sheet)
- Use Dialog for tablet/desktop (centered modal)

**Implementation Pattern**:
```typescript
const isMobile = useMediaQuery('(max-width: 768px)');

return isMobile ? (
  <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent side="bottom" className="h-[90vh]">
      {content}
    </SheetContent>
  </Sheet>
) : (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent>
      {content}
    </DialogContent>
  </Dialog>
);
```

### 6. Utility Hooks

#### useMediaQuery Hook
**New Hook**: `hooks/use-media-query.ts`

**Purpose**: Detect viewport size for conditional rendering

**Interface**:
```typescript
function useMediaQuery(query: string): boolean;

// Usage
const isMobile = useMediaQuery('(max-width: 768px)');
const isTablet = useMediaQuery('(min-width: 768px) and (max-width: 1024px)');
const isDesktop = useMediaQuery('(min-width: 1024px)');
```

#### useOrientation Hook
**New Hook**: `hooks/use-orientation.ts`

**Purpose**: Detect device orientation

**Interface**:
```typescript
function useOrientation(): 'portrait' | 'landscape';
```

#### useTouchDevice Hook
**New Hook**: `hooks/use-touch-device.ts`

**Purpose**: Detect if device supports touch

**Interface**:
```typescript
function useTouchDevice(): boolean;
```

## Data Models

### Responsive Configuration

```typescript
interface ResponsiveConfig {
  breakpoints: {
    mobile: number;    // 768
    tablet: number;    // 1024
    desktop: number;   // 1280
  };
  touchTargetSize: {
    minimum: number;   // 44px
    spacing: number;   // 8px
  };
  gridColumns: {
    mobile: number;    // 1
    tablet: number;    // 2
    desktop: number;   // 3
  };
}
```

### Viewport Context

```typescript
interface ViewportContext {
  width: number;
  height: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  orientation: 'portrait' | 'landscape';
  isTouch: boolean;
}
```

### Component Responsive Props

```typescript
interface ResponsiveProps {
  mobile?: React.CSSProperties | string;
  tablet?: React.CSSProperties | string;
  desktop?: React.CSSProperties | string;
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property Reflection

After analyzing all acceptance criteria, I identified the following redundancies:

**Touch Target Redundancies:**
- Requirements 1.4, 2.5, 4.5, 5.3, 6.4, 8.4, 11.4, 13.1 all specify the same 44x44px minimum touch target requirement
- **Consolidation**: Single comprehensive property covering all interactive elements across all viewports

**Grid Layout Redundancies:**
- Requirements 3.1, 3.2, 3.3 specify grid columns for dashboard pages
- Requirements 7.2, 7.3 specify similar grid patterns for landing pages
- Requirements 11.1, 12.2 repeat grid requirements for specific page types
- **Consolidation**: Single property for responsive grid behavior across all page types

**Table/Data Display Redundancies:**
- Requirements 4.1, 4.2, 11.3, 12.4 all address table responsiveness
- **Consolidation**: Single comprehensive property for table transformation patterns

**Form Layout Redundancies:**
- Requirements 5.1, 5.2, 6.5 address form responsiveness
- **Consolidation**: Single property for form layouts (6.5 is covered by form properties)

**Image Optimization Redundancies:**
- Requirements 9.1 and 14.4 both address image sizing for mobile
- **Consolidation**: Single property for responsive images

**Body Scroll Prevention Redundancies:**
- Requirements 1.5 and 6.6 both address preventing body scroll when overlays are open
- **Consolidation**: Single property for overlay scroll behavior

**High-Level Requirements:**
- Requirements 17.1-17.5 are implementation goals, not testable properties
- Requirements 18.1-18.5 are testing procedures, not functional requirements

**Subjective/Non-Testable Requirements:**
- Requirements 3.5, 7.5, 10.2, 10.5, 11.5, 15.2, 15.3 contain subjective terms like "readable," "prominent," "appropriate"
- These will be addressed through design guidelines rather than automated tests

After consolidation, we have **35 unique testable properties** instead of 90 acceptance criteria.

### Property 1: Touch Target Minimum Size

*For any* interactive element (button, link, input, checkbox, radio button) on any viewport size, the element's clickable/tappable area SHALL be at least 44x44 pixels.

**Validates: Requirements 1.4, 2.5, 4.5, 5.3, 6.4, 8.4, 11.4, 13.1**

### Property 2: Touch Target Spacing

*For any* two adjacent interactive elements, the spacing between their touch areas SHALL be at least 8 pixels.

**Validates: Requirements 13.2**

### Property 3: Hamburger Menu Visibility

*For any* viewport width below 768px, the navigation component SHALL display a hamburger menu icon in the top bar.

**Validates: Requirements 1.1**

### Property 4: Sidebar Overlay Behavior

*For any* viewport width below 1024px, when the hamburger menu is activated, the sidebar SHALL open as an overlay (not fixed/inline) with appropriate backdrop.

**Validates: Requirements 1.2, 2.1, 2.2, 2.4**

### Property 5: Sidebar Dismissal Mechanisms

*For any* viewport where the sidebar is displayed as an overlay, the sidebar SHALL provide both a close button and a backdrop that dismiss the sidebar when activated.

**Validates: Requirements 1.3**

### Property 6: Overlay Scroll Prevention

*For any* overlay component (sidebar, modal, dialog, sheet) when open, the body element SHALL have scroll prevention applied (overflow: hidden or equivalent).

**Validates: Requirements 1.5, 6.6**

### Property 7: Top Bar Fixed Positioning

*For any* viewport size, the top bar SHALL maintain fixed positioning (position: fixed) at the top of the viewport.

**Validates: Requirements 2.3**

### Property 8: Responsive Grid Columns

*For any* grid layout component:
- At viewport width < 768px, grid SHALL use 1 column (grid-cols-1)
- At viewport width 768px-1024px, grid SHALL use 2 columns (md:grid-cols-2)
- At viewport width ≥ 1024px, grid SHALL use 3 columns (lg:grid-cols-3)

**Validates: Requirements 3.1, 3.2, 3.3, 7.2, 7.3, 11.1, 12.2**

### Property 9: Responsive Content Padding

*For any* content container:
- At viewport width < 640px, padding SHALL be 1rem (p-4)
- At viewport width ≥ 640px, padding SHALL be 1.5rem (p-6)

**Validates: Requirements 3.4, 8.1**

### Property 10: Chart Responsive Scaling

*For any* chart or graph component, the component SHALL scale proportionally to fit the viewport width without horizontal overflow.

**Validates: Requirements 3.6, 11.2**

### Property 11: Table Mobile Transformation

*For any* data table at viewport width < 768px, the table SHALL either:
- Transform to a card-based layout, OR
- Enable horizontal scroll with visual scroll indicators

**Validates: Requirements 4.1, 11.3**

### Property 12: Table Scroll Indicators

*For any* data table with horizontal scroll enabled, visual scroll indicators (shadows or arrows) SHALL be displayed at the scrollable edges.

**Validates: Requirements 4.2, 12.4**

### Property 13: Table Column Prioritization

*For any* data table at viewport width < 768px, only essential columns SHALL be visible, with secondary columns hidden.

**Validates: Requirements 4.3**

### Property 14: Table Detail View Access

*For any* data table where columns are hidden, an expand/detail mechanism SHALL be provided to access all data.

**Validates: Requirements 4.4**

### Property 15: Form Field Stacking

*For any* form at viewport width < 768px, all form fields SHALL be stacked vertically (single column layout).

**Validates: Requirements 5.1**

### Property 16: Form Multi-Column Layout

*For any* form at viewport width ≥ 768px, the form SHALL use multi-column grid layout (md:grid-cols-2) where appropriate.

**Validates: Requirements 5.2**

### Property 17: Form Label Positioning

*For any* form field at viewport width < 768px, labels SHALL be positioned above inputs (flex-direction: column).

**Validates: Requirements 5.4**

### Property 18: Form Error Message Layout

*For any* form with validation errors, error messages SHALL display without causing horizontal overflow or layout breaks on any viewport size.

**Validates: Requirements 5.5**

### Property 19: Form Button Width

*For any* form button:
- At viewport width < 768px, button SHALL be full-width (w-full)
- At viewport width ≥ 768px, button SHALL be auto-width (w-auto)

**Validates: Requirements 5.6**

### Property 20: Modal Mobile Full-Screen

*For any* modal/dialog at viewport width < 768px, the modal SHALL display as full-screen overlay or bottom sheet.

**Validates: Requirements 6.1**

### Property 21: Modal Desktop Centered

*For any* modal/dialog at viewport width ≥ 768px, the modal SHALL display as a centered dialog with max-width constraints.

**Validates: Requirements 6.2**

### Property 22: Modal Content Scrollability

*For any* modal/dialog where content height exceeds viewport height, the modal content SHALL be scrollable.

**Validates: Requirements 6.3**

### Property 23: Landing Page Mobile Stacking

*For any* landing page section (hero, features, pricing) at viewport width < 768px, content SHALL be stacked vertically.

**Validates: Requirements 7.1**

### Property 24: Landing Page Hero Text Scaling

*For any* landing page hero text:
- At viewport width < 768px, font size SHALL be text-3xl or equivalent
- At viewport width ≥ 1024px, font size SHALL be text-5xl or equivalent

**Validates: Requirements 7.4**

### Property 25: Pricing Card Mobile Stacking

*For any* pricing card layout at viewport width < 768px, cards SHALL be stacked vertically with full width.

**Validates: Requirements 7.6**

### Property 26: Auth Form Full-Width Inputs

*For any* authentication form at viewport width < 768px, form inputs SHALL be full-width (w-full).

**Validates: Requirements 8.2**

### Property 27: Auth Social Login Stacking

*For any* authentication page with social login buttons at viewport width < 768px, buttons SHALL be stacked vertically.

**Validates: Requirements 8.3**

### Property 28: Auth Form Max-Width Constraint

*For any* authentication form at viewport width ≥ 768px, the form container SHALL have max-width constraint (max-w-md).

**Validates: Requirements 8.5**

### Property 29: Responsive Image Scaling

*For any* image element, the image SHALL scale proportionally without distortion (maintain aspect ratio) across all viewport sizes.

**Validates: Requirements 9.2**

### Property 30: Avatar Responsive Sizing

*For any* avatar image:
- At viewport width < 768px, avatar SHALL use smaller dimensions
- At viewport width ≥ 768px, avatar SHALL use larger dimensions

**Validates: Requirements 9.3**

### Property 31: Image Lazy Loading

*For any* image below the fold, the image SHALL have lazy loading enabled (loading="lazy" attribute or intersection observer).

**Validates: Requirements 9.4, 14.1**

### Property 32: Media Aspect Ratio Preservation

*For any* video or embedded media element, the element SHALL maintain responsive aspect ratio across all viewport sizes.

**Validates: Requirements 9.5**

### Property 33: Responsive Typography Scaling

*For any* text element:
- At viewport width < 768px, base font size SHALL be text-sm
- At viewport width ≥ 768px, base font size SHALL be text-base
- Headings SHALL scale from text-xl (mobile) to text-3xl (desktop)

**Validates: Requirements 10.1, 10.4**

### Property 34: Responsive Spacing

*For any* spacing utility (gap, margin, padding):
- At viewport width < 768px, spacing SHALL use smaller values (gap-2)
- At viewport width 768px-1024px, spacing SHALL use medium values (gap-4)
- At viewport width ≥ 1024px, spacing SHALL use larger values (gap-6)

**Validates: Requirements 10.3**

### Property 35: Operations Filter Panel Mobile

*For any* operations/admin page with filter panel at viewport width < 768px, filters SHALL be accessible via drawer/sheet component.

**Validates: Requirements 12.5**

### Property 36: Admin Action Button Visibility

*For any* admin action button, the button SHALL be visible and accessible on all viewport sizes.

**Validates: Requirements 12.3**

### Property 37: Touch Visual Feedback

*For any* interactive element on touch devices, the element SHALL provide visual feedback (active state, ripple, or highlight) when tapped.

**Validates: Requirements 13.3**

### Property 38: Touch Device Hover Alternatives

*For any* hover-only interaction on touch devices, an alternative touch-based interaction SHALL be provided.

**Validates: Requirements 13.4**

### Property 39: Dropdown Touch Compatibility

*For any* dropdown menu or select component, the component SHALL open/close properly with touch input.

**Validates: Requirements 13.5**

### Property 40: Skeleton Loading States

*For any* asynchronously loaded content, a skeleton loading state SHALL be displayed during loading on all viewport sizes.

**Validates: Requirements 14.5**

### Property 41: Orientation Layout Adaptation

*For any* viewport, when device orientation changes from portrait to landscape or vice versa, the layout SHALL adapt to the new orientation.

**Validates: Requirements 15.1**

### Property 42: Modal Orientation Sizing

*For any* modal/dialog, the modal SHALL remain properly sized (fit within viewport bounds) in both portrait and landscape orientations.

**Validates: Requirements 15.4**

### Property 43: Orientation State Preservation

*For any* page with scroll position or form state, when device orientation changes, scroll position and form values SHALL be preserved.

**Validates: Requirements 15.5**

### Property 44: Keyboard Accessibility

*For any* interactive element, the element SHALL be accessible via keyboard navigation (Tab key) on devices with external keyboards.

**Validates: Requirements 16.1**

### Property 45: Heading Hierarchy Consistency

*For any* page on any viewport size, heading elements SHALL maintain proper semantic hierarchy (h1 → h2 → h3, no skipped levels).

**Validates: Requirements 16.2**

### Property 46: Focus Indicator Visibility

*For any* interactive element, when focused, a visible focus indicator SHALL be displayed.

**Validates: Requirements 16.3**

### Property 47: Mobile UI ARIA Labels

*For any* mobile-specific UI pattern (hamburger menu, bottom sheet, drawer), appropriate ARIA labels and attributes SHALL be present.

**Validates: Requirements 16.4**



### Property 48: Color Contrast Compliance

*For any* text element on any background on any viewport size, the color contrast ratio SHALL meet WCAG AA standards (4.5:1 for normal text, 3:1 for large text).

**Validates: Requirements 16.5**

## Error Handling

### Viewport Detection Errors

**Scenario**: Media query or viewport detection fails
**Handling**: 
- Fallback to mobile-first base styles (safest default)
- Log error to monitoring service
- Gracefully degrade to single-column layouts
- Ensure core functionality remains accessible

**Implementation**:
```typescript
try {
  const isMobile = useMediaQuery('(max-width: 768px)');
} catch (error) {
  console.error('Media query failed:', error);
  // Fallback to mobile layout
  const isMobile = true;
}
```

### Image Loading Errors

**Scenario**: Responsive images fail to load
**Handling**:
- Display fallback placeholder image
- Retry loading with exponential backoff
- Log error with image URL and viewport size
- Ensure layout doesn't break (maintain aspect ratio container)

**Implementation**:
```typescript
<Image
  src={imageSrc}
  alt={altText}
  onError={(e) => {
    e.currentTarget.src = '/fallback-image.png';
    logError('Image load failed', { src: imageSrc, viewport });
  }}
/>
```

### Orientation Change Errors

**Scenario**: State loss during orientation change
**Handling**:
- Persist critical state to sessionStorage before orientation change
- Restore state after orientation change completes
- Preserve scroll position using scroll restoration API
- Maintain form values using controlled components

**Implementation**:
```typescript
useEffect(() => {
  const handleOrientationChange = () => {
    // Save state
    sessionStorage.setItem('scrollPosition', window.scrollY.toString());
    
    // Restore after layout settles
    setTimeout(() => {
      const savedPosition = sessionStorage.getItem('scrollPosition');
      if (savedPosition) {
        window.scrollTo(0, parseInt(savedPosition));
      }
    }, 100);
  };
  
  window.addEventListener('orientationchange', handleOrientationChange);
  return () => window.removeEventListener('orientationchange', handleOrientationChange);
}, []);
```

### Touch Event Errors

**Scenario**: Touch events not firing or conflicting with mouse events
**Handling**:
- Use pointer events API for unified handling
- Prevent default on touch events where appropriate
- Add passive event listeners for scroll performance
- Fallback to click events if touch not supported

**Implementation**:
```typescript
const handleInteraction = (e: React.PointerEvent) => {
  // Works for both touch and mouse
  e.preventDefault();
  // Handle interaction
};

<button onPointerDown={handleInteraction}>
```

### Modal/Overlay Scroll Lock Errors

**Scenario**: Body scroll not prevented when modal opens
**Handling**:
- Use multiple scroll prevention techniques (overflow, position, touch-action)
- Track modal stack to handle nested modals
- Restore scroll position when modal closes
- Handle iOS-specific scroll issues

**Implementation**:
```typescript
useEffect(() => {
  if (isOpen) {
    const scrollY = window.scrollY;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    
    return () => {
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo(0, scrollY);
    };
  }
}, [isOpen]);
```

### Grid Layout Overflow Errors

**Scenario**: Grid items overflow container on small screens
**Handling**:
- Use `min-w-0` to allow grid items to shrink
- Apply `overflow-hidden` or `overflow-x-auto` to containers
- Use `break-words` for text content
- Test with long unbreakable strings

**Implementation**:
```typescript
<div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
  <div className="min-w-0 overflow-hidden">
    <p className="break-words">{longText}</p>
  </div>
</div>
```

### Table Horizontal Scroll Errors

**Scenario**: Table doesn't scroll horizontally or scroll indicators missing
**Handling**:
- Wrap table in container with `overflow-x-auto`
- Add scroll shadows using CSS gradients or pseudo-elements
- Provide visual hint that table is scrollable
- Ensure scroll works with touch gestures

**Implementation**:
```typescript
<div className="relative overflow-x-auto">
  <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-white to-transparent pointer-events-none" />
  <table className="min-w-full">
    {/* table content */}
  </table>
  <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent pointer-events-none" />
</div>
```

### Form Validation Display Errors

**Scenario**: Validation errors cause layout shift or overflow
**Handling**:
- Reserve space for error messages (min-height)
- Use absolute positioning for error tooltips on mobile
- Ensure error messages don't push content off screen
- Scroll to first error on form submission

**Implementation**:
```typescript
<div className="relative">
  <Input {...field} />
  <div className="min-h-[20px] text-sm text-red-600 mt-1">
    {error?.message}
  </div>
</div>
```

### Lazy Loading Errors

**Scenario**: Lazy loaded components fail to load
**Handling**:
- Provide error boundary for lazy loaded components
- Display error message with retry button
- Log error with component name and viewport
- Fallback to loading spinner or placeholder

**Implementation**:
```typescript
const LazyComponent = lazy(() => 
  import('./Component').catch(err => {
    console.error('Lazy load failed:', err);
    return { default: () => <ErrorFallback onRetry={() => window.location.reload()} /> };
  })
);
```

### Breakpoint Mismatch Errors

**Scenario**: Server-rendered HTML doesn't match client viewport
**Handling**:
- Use `useEffect` for viewport-dependent rendering
- Suppress hydration warnings for viewport-specific content
- Render mobile-first on server, enhance on client
- Use CSS media queries instead of JS where possible

**Implementation**:
```typescript
const [isMounted, setIsMounted] = useState(false);
const isMobile = useMediaQuery('(max-width: 768px)');

useEffect(() => {
  setIsMounted(true);
}, []);

if (!isMounted) {
  // Server render: mobile-first
  return <MobileLayout />;
}

return isMobile ? <MobileLayout /> : <DesktopLayout />;
```

## Testing Strategy

### Overview

The responsive design implementation requires a dual testing approach combining unit tests for specific behaviors and property-based tests for universal responsive properties. This ensures both concrete edge cases and general correctness across all viewport sizes.

### Testing Tools

**Property-Based Testing Library**: `@fast-check/vitest` (for Vitest) or `jsverify` (for Jest)
- Minimum 100 iterations per property test
- Generates random viewport widths, element dimensions, and content
- Validates universal properties across input space

**Component Testing**: Vitest + React Testing Library
- Test specific responsive behaviors
- Verify component rendering at different breakpoints
- Test user interactions on touch devices

**Visual Regression Testing**: Playwright or Cypress
- Capture screenshots at standard breakpoints
- Compare against baseline images
- Detect unintended layout changes

**Accessibility Testing**: axe-core + jest-axe
- Validate ARIA labels and attributes
- Check color contrast ratios
- Verify keyboard navigation

### Property-Based Test Configuration

Each property test must:
1. Run minimum 100 iterations
2. Reference the design document property in a comment
3. Use the tag format: `Feature: responsive-design, Property {number}: {property_text}`

**Example Property Test Structure**:
```typescript
import fc from '@fast-check/vitest';
import { describe, it, expect } from 'vitest';

describe('Responsive Design Properties', () => {
  // Feature: responsive-design, Property 1: Touch Target Minimum Size
  it('ensures all interactive elements have minimum 44x44px touch targets', () => {
    fc.assert(
      fc.property(
        fc.record({
          elementType: fc.constantFrom('button', 'link', 'input', 'checkbox'),
          viewportWidth: fc.integer({ min: 320, max: 1920 }),
          content: fc.string({ minLength: 1, maxLength: 50 })
        }),
        ({ elementType, viewportWidth, content }) => {
          // Render element at viewport width
          const element = renderInteractiveElement(elementType, content, viewportWidth);
          
          // Get computed dimensions
          const { width, height } = element.getBoundingClientRect();
          
          // Assert minimum touch target size
          expect(width).toBeGreaterThanOrEqual(44);
          expect(height).toBeGreaterThanOrEqual(44);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Unit Test Strategy

Unit tests focus on:
- **Specific examples**: Test known edge cases (e.g., 767px vs 768px breakpoint)
- **Integration points**: Test component interactions (e.g., modal opening prevents scroll)
- **Error conditions**: Test error handling (e.g., image load failure)

**Example Unit Test**:
```typescript
describe('Navigation Component', () => {
  it('displays hamburger menu below 768px', () => {
    // Set viewport to 767px
    global.innerWidth = 767;
    global.dispatchEvent(new Event('resize'));
    
    const { getByLabelText } = render(<Navigation />);
    
    expect(getByLabelText('Open menu')).toBeInTheDocument();
  });
  
  it('hides hamburger menu at 768px and above', () => {
    global.innerWidth = 768;
    global.dispatchEvent(new Event('resize'));
    
    const { queryByLabelText } = render(<Navigation />);
    
    expect(queryByLabelText('Open menu')).not.toBeInTheDocument();
  });
});
```

### Property Test Coverage

**Property 1-2: Touch Targets**
- Generate random interactive elements with various content lengths
- Test at random viewport widths (320px - 1920px)
- Verify minimum dimensions and spacing

**Property 3-7: Navigation**
- Generate random viewport widths
- Verify hamburger visibility, sidebar behavior, scroll prevention
- Test overlay dismissal mechanisms

**Property 8-9: Grid Layouts**
- Generate random grid configurations
- Test column counts at each breakpoint
- Verify padding scales correctly

**Property 10: Charts**
- Generate random chart data and viewport widths
- Verify no horizontal overflow
- Check proportional scaling

**Property 11-14: Tables**
- Generate random table data (varying row/column counts)
- Test transformation to card layout on mobile
- Verify scroll indicators appear when needed

**Property 15-19: Forms**
- Generate random form configurations (field counts, types)
- Test stacking on mobile, multi-column on desktop
- Verify button width changes

**Property 20-22: Modals**
- Generate random modal content (varying heights)
- Test full-screen on mobile, centered on desktop
- Verify scrollability when content exceeds viewport

**Property 23-25: Landing Pages**
- Generate random landing page sections
- Test stacking on mobile, grid on desktop
- Verify text scaling

**Property 26-28: Auth Forms**
- Generate random auth form configurations
- Test input width and social button stacking
- Verify max-width constraints

**Property 29-32: Images**
- Generate random image dimensions and viewport widths
- Test aspect ratio preservation
- Verify lazy loading attributes

**Property 33-34: Typography**
- Generate random text content and viewport widths
- Test font size scaling
- Verify spacing scales correctly

**Property 35-36: Admin Pages**
- Generate random admin page configurations
- Test filter panel accessibility
- Verify action button visibility

**Property 37-39: Touch Interactions**
- Generate random interactive elements
- Test visual feedback on touch
- Verify dropdown touch compatibility

**Property 40: Loading States**
- Generate random async content scenarios
- Verify skeleton states display during loading

**Property 41-43: Orientation**
- Simulate orientation changes
- Test layout adaptation
- Verify state preservation

**Property 44-48: Accessibility**
- Generate random page structures
- Test keyboard navigation
- Verify ARIA labels and color contrast

### Visual Regression Test Strategy

**Breakpoint Screenshots**:
- Capture at: 375px (mobile), 768px (tablet), 1024px (desktop), 1440px (large desktop)
- Test in both portrait and landscape orientations
- Compare against baseline images

**Pages to Test**:
- Dashboard home page
- Dashboard sub-pages (debts-loans, insurance, etc.)
- Landing pages (home, features, pricing)
- Auth pages (login, signup)
- Operations/admin pages
- Modal/dialog examples

**Example Playwright Test**:
```typescript
import { test, expect } from '@playwright/test';

test.describe('Responsive Visual Regression', () => {
  const viewports = [
    { width: 375, height: 667, name: 'mobile' },
    { width: 768, height: 1024, name: 'tablet' },
    { width: 1024, height: 768, name: 'desktop' }
  ];
  
  for (const viewport of viewports) {
    test(`dashboard renders correctly at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      
      await expect(page).toHaveScreenshot(`dashboard-${viewport.name}.png`);
    });
  }
});
```

### Accessibility Test Strategy

**Automated Accessibility Tests**:
```typescript
import { axe, toHaveNoViolations } from 'jest-axe';
expect.extend(toHaveNoViolations);

describe('Responsive Accessibility', () => {
  it('meets WCAG AA standards on mobile', async () => {
    const { container } = render(<Dashboard />, {
      viewport: { width: 375, height: 667 }
    });
    
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
  
  it('maintains heading hierarchy on all viewports', () => {
    const viewports = [375, 768, 1024];
    
    viewports.forEach(width => {
      const { container } = render(<Dashboard />, {
        viewport: { width, height: 800 }
      });
      
      const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
      const levels = Array.from(headings).map(h => parseInt(h.tagName[1]));
      
      // Verify no skipped levels
      for (let i = 1; i < levels.length; i++) {
        expect(levels[i] - levels[i-1]).toBeLessThanOrEqual(1);
      }
    });
  });
});
```

### Manual Testing Checklist

**Device Testing**:
- [ ] Test on actual iPhone (iOS Safari)
- [ ] Test on actual Android phone (Chrome)
- [ ] Test on actual iPad (iOS Safari)
- [ ] Test on actual Android tablet (Chrome)
- [ ] Test on desktop browsers (Chrome, Firefox, Safari, Edge)

**Interaction Testing**:
- [ ] Verify touch targets are easy to tap
- [ ] Test swipe gestures on mobile
- [ ] Verify dropdown menus work with touch
- [ ] Test form input with on-screen keyboard
- [ ] Verify modal dismissal with backdrop tap

**Orientation Testing**:
- [ ] Test portrait to landscape transition
- [ ] Test landscape to portrait transition
- [ ] Verify scroll position preserved
- [ ] Verify form state preserved
- [ ] Test modal behavior in both orientations

**Performance Testing**:
- [ ] Measure Largest Contentful Paint (LCP) on mobile
- [ ] Measure First Input Delay (FID) on mobile
- [ ] Measure Cumulative Layout Shift (CLS) on mobile
- [ ] Verify lazy loading works correctly
- [ ] Test with slow 3G network throttling

### Test Organization

**Directory Structure**:
```
tests/
├── unit/
│   ├── components/
│   │   ├── navigation.test.tsx
│   │   ├── responsive-grid.test.tsx
│   │   └── responsive-table.test.tsx
│   └── hooks/
│       ├── use-media-query.test.ts
│       └── use-orientation.test.ts
├── property/
│   ├── touch-targets.property.test.ts
│   ├── navigation.property.test.ts
│   ├── layouts.property.test.ts
│   ├── forms.property.test.ts
│   └── accessibility.property.test.ts
├── visual/
│   ├── dashboard.visual.test.ts
│   ├── landing.visual.test.ts
│   └── auth.visual.test.ts
└── e2e/
    ├── mobile-navigation.e2e.test.ts
    ├── tablet-interactions.e2e.test.ts
    └── orientation-changes.e2e.test.ts
```

### Continuous Integration

**CI Pipeline Requirements**:
1. Run all unit tests on every commit
2. Run property tests on every pull request
3. Run visual regression tests on main branch
4. Run accessibility tests on every pull request
5. Generate coverage report (target: 80% coverage for responsive components)

**Test Execution Time Targets**:
- Unit tests: < 30 seconds
- Property tests: < 2 minutes (100 iterations × ~50 properties)
- Visual regression tests: < 5 minutes
- E2E tests: < 10 minutes

### Test Data Generators

**Viewport Generator**:
```typescript
const viewportArbitrary = fc.record({
  width: fc.integer({ min: 320, max: 1920 }),
  height: fc.integer({ min: 568, max: 1080 }),
  orientation: fc.constantFrom('portrait', 'landscape')
});
```

**Interactive Element Generator**:
```typescript
const interactiveElementArbitrary = fc.record({
  type: fc.constantFrom('button', 'link', 'input', 'checkbox', 'radio'),
  label: fc.string({ minLength: 1, maxLength: 50 }),
  disabled: fc.boolean(),
  variant: fc.constantFrom('primary', 'secondary', 'ghost')
});
```

**Grid Configuration Generator**:
```typescript
const gridConfigArbitrary = fc.record({
  itemCount: fc.integer({ min: 1, max: 20 }),
  viewportWidth: fc.integer({ min: 320, max: 1920 }),
  gap: fc.constantFrom('sm', 'md', 'lg')
});
```

**Table Data Generator**:
```typescript
const tableDataArbitrary = fc.record({
  rows: fc.integer({ min: 0, max: 100 }),
  columns: fc.integer({ min: 1, max: 20 }),
  hasActions: fc.boolean(),
  viewportWidth: fc.integer({ min: 320, max: 1920 })
});
```

### Success Criteria

The responsive design implementation is considered complete when:

1. **All property tests pass** with 100 iterations each
2. **Unit test coverage** reaches 80% for responsive components
3. **Visual regression tests** show no unintended changes
4. **Accessibility tests** pass with no violations
5. **Manual device testing** confirms usability on actual devices
6. **Performance metrics** meet targets (LCP < 2.5s, FID < 100ms, CLS < 0.1)
7. **All 18 requirements** are validated through automated tests

---

**Document Version**: 1.0  
**Last Updated**: 2024  
**Status**: Complete - Ready for Implementation
