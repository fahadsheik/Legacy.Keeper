# Responsive Modal Components

This document describes the responsive modal implementation for Task 8 of the responsive design spec.

## Overview

The responsive modal system provides components that automatically adapt to different viewport sizes:
- **Mobile (< 768px)**: Full-screen bottom sheet for optimal touch interaction
- **Desktop (≥ 768px)**: Centered dialog with max-width constraint

## Components

### 1. Enhanced Dialog Component (`components/ui/dialog.tsx`)

**Task 8.1 Implementation**

The `DialogContent` component has been enhanced with responsive behavior:

#### Features:
- **Full-screen on mobile**: Uses `inset-0 w-full h-full p-4` for mobile viewports
- **Centered on desktop**: Uses `sm:left-[50%] sm:top-[50%] sm:translate-x-[-50%] sm:translate-y-[-50%]` for tablet/desktop
- **Responsive padding**: `p-4` on mobile, `sm:p-6` on desktop
- **Scrollable content**: `overflow-y-auto` ensures content is scrollable when exceeding viewport height
- **Max-height constraint**: `sm:max-h-[90vh]` prevents dialog from exceeding 90% of viewport height on desktop
- **Touch-friendly close button**: Built-in close button with `min-h-[44px] min-w-[44px]` for accessibility

#### Props:
```typescript
interface DialogContentProps {
  showCloseButton?: boolean; // Default: true
  className?: string;
  children: React.ReactNode;
}
```

#### Usage:
```tsx
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>My Dialog</DialogTitle>
    </DialogHeader>
    <div>Content here</div>
  </DialogContent>
</Dialog>
```

### 2. Enhanced Sheet Component (`components/ui/sheet.tsx`)

The `SheetContent` component has been enhanced to ensure the close button meets touch target requirements:

#### Features:
- **Touch-friendly close button**: `min-h-[44px] min-w-[44px]` ensures 44x44px minimum size
- **Flexible positioning**: Supports `top`, `bottom`, `left`, `right` sides
- **Overlay backdrop**: Semi-transparent backdrop for focus

### 3. ResponsiveModal Component (`components/ui/responsive-modal.tsx`)

**Task 8.3 Implementation**

A wrapper component that conditionally renders Sheet (mobile) or Dialog (desktop) based on viewport size.

#### Components:
- `ResponsiveModal`: Main wrapper component
- `ResponsiveModalHeader`: Responsive header wrapper
- `ResponsiveModalTitle`: Responsive title component
- `ResponsiveModalDescription`: Responsive description component
- `ResponsiveModalFooter`: Responsive footer wrapper

#### Features:
- **Automatic viewport detection**: Uses `useMediaQuery("(max-width: 767px)")` to detect mobile
- **Seamless switching**: Automatically switches between Sheet and Dialog
- **Consistent API**: Same props and children work for both mobile and desktop
- **Touch-optimized**: 44x44px minimum close button on all viewports
- **Scrollable**: Content scrolls when exceeding viewport height

#### Props:
```typescript
interface ResponsiveModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}
```

#### Usage:
```tsx
import {
  ResponsiveModal,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
  ResponsiveModalDescription,
  ResponsiveModalFooter,
} from "@/components/ui/responsive-modal"

function MyComponent() {
  const [open, setOpen] = useState(false)

  return (
    <ResponsiveModal open={open} onOpenChange={setOpen}>
      <ResponsiveModalHeader>
        <ResponsiveModalTitle>Title</ResponsiveModalTitle>
        <ResponsiveModalDescription>Description</ResponsiveModalDescription>
      </ResponsiveModalHeader>
      
      <div>Your content here</div>
      
      <ResponsiveModalFooter>
        <Button onClick={() => setOpen(false)}>Close</Button>
      </ResponsiveModalFooter>
    </ResponsiveModal>
  )
}
```

## Requirements Validation

### Task 8.1: ResponsiveDialog Component ✅

- ✅ **Requirement 6.1**: Modal opens full-screen on phone viewport (< 768px)
  - Implemented with `inset-0 w-full h-full` classes
  
- ✅ **Requirement 6.2**: Modal displays centered with max-width on tablet/desktop (≥ 768px)
  - Implemented with `sm:left-[50%] sm:top-[50%] sm:translate-x-[-50%] sm:translate-y-[-50%] sm:max-w-lg`
  
- ✅ **Requirement 6.3**: Modal content is scrollable when exceeding viewport height
  - Implemented with `overflow-y-auto` and `sm:max-h-[90vh]`
  
- ✅ **Requirement 6.5**: Responsive padding applied to modal content
  - Implemented with `p-4 sm:p-6`

### Task 8.3: Conditional Sheet/Dialog Rendering ✅

- ✅ **Requirement 6.1**: Uses Sheet component for mobile full-screen overlays
  - ResponsiveModal renders Sheet when `isMobile` is true
  
- ✅ **Requirement 6.2**: Uses Dialog component for tablet/desktop centered modals
  - ResponsiveModal renders Dialog when `isMobile` is false
  
- ✅ **Requirement 6.4**: Close buttons are 44x44px minimum
  - Both Dialog and Sheet close buttons have `min-h-[44px] min-w-[44px]` classes

## Testing

Unit tests are provided in `components/ui/responsive-modal.test.tsx`:

- ✅ Renders Sheet component on mobile viewport
- ✅ Renders Dialog component on desktop viewport
- ✅ Applies custom className correctly
- ✅ Switches between Sheet and Dialog on viewport change
- ✅ Close buttons meet 44x44px minimum touch target size

Run tests:
```bash
npm run test -- components/ui/responsive-modal.test.tsx
```

## Examples

See `components/ui/responsive-modal.example.tsx` for complete usage examples:

1. **Basic ResponsiveModal**: Simple modal with header, content, and footer
2. **Form in ResponsiveModal**: Form submission within modal
3. **Scrollable Content**: Long content that scrolls within modal
4. **Custom Styling**: Applying custom classes to modal

## Browser Support

- Modern browsers with CSS Grid support
- Mobile Safari (iOS 12+)
- Chrome/Edge (mobile and desktop)
- Firefox (mobile and desktop)

## Accessibility

- ✅ Close buttons are keyboard accessible
- ✅ Close buttons have `sr-only` text for screen readers
- ✅ Minimum 44x44px touch targets for mobile accessibility
- ✅ Proper ARIA labels and roles (inherited from Radix UI)
- ✅ Focus trap when modal is open
- ✅ Escape key closes modal

## Performance

- Uses `useMediaQuery` hook with debouncing (100ms) to prevent excessive re-renders
- SSR-safe implementation (no hydration mismatches)
- Lazy evaluation of viewport size

## Migration Guide

### From existing Dialog usage:

**Before:**
```tsx
<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Title</DialogTitle>
    </DialogHeader>
    <div>Content</div>
  </DialogContent>
</Dialog>
```

**After (for responsive behavior):**
```tsx
<ResponsiveModal open={open} onOpenChange={setOpen}>
  <ResponsiveModalHeader>
    <ResponsiveModalTitle>Title</ResponsiveModalTitle>
  </ResponsiveModalHeader>
  <div>Content</div>
</ResponsiveModal>
```

### When to use each:

- **Use `Dialog`**: When you want desktop-only modal behavior (e.g., admin panels)
- **Use `ResponsiveModal`**: When you want mobile-optimized full-screen behavior
- **Use `Sheet`**: When you want mobile-only drawer/sheet behavior

## Future Enhancements

Potential improvements for future iterations:

1. Add swipe-to-close gesture for mobile Sheet
2. Add animation preferences (reduced motion support)
3. Add custom breakpoint configuration
4. Add position variants (top, bottom, left, right) for ResponsiveModal
5. Add nested modal support with z-index management
