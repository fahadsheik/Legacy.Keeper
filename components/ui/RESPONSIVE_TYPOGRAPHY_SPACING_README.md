# Responsive Typography and Spacing Utilities

This document describes the responsive typography and spacing utilities implemented for the application. These utilities follow a mobile-first approach with progressive enhancement for tablet and desktop viewports.

## Overview

The responsive utilities ensure:
- **Typography scales appropriately** across all viewport sizes
- **Spacing maintains consistent vertical rhythm** across breakpoints
- **Readability is optimized** with proper line heights
- **Mobile-first approach** with progressive enhancement

## Requirements Validation

**Validates:**
- Requirement 10.1: Responsive font sizes (text-sm mobile, text-base desktop)
- Requirement 10.2: Appropriate line heights for readability
- Requirement 10.3: Responsive spacing (gap-2 mobile, gap-4 tablet, gap-6 desktop)
- Requirement 10.4: Heading scaling (text-xl mobile, text-3xl desktop)
- Requirement 10.5: Consistent vertical rhythm

## Typography Utilities

### ResponsiveText Component

A component for responsive body text that automatically scales based on viewport size.

```tsx
import { ResponsiveText } from '@/components/ui/responsive-typography';

// Default (base size)
<ResponsiveText>
  This text scales from text-sm on mobile to text-base on desktop
</ResponsiveText>

// Small size
<ResponsiveText size="sm">
  Smaller text for captions or secondary content
</ResponsiveText>

// Large size
<ResponsiveText size="lg">
  Larger text for emphasis
</ResponsiveText>

// Custom element
<ResponsiveText as="span" size="base">
  Inline text element
</ResponsiveText>
```

**Size Variants:**
- `xs`: text-xs → sm:text-sm
- `sm`: text-sm → md:text-base
- `base`: text-sm → md:text-base (default)
- `lg`: text-base → md:text-lg

### ResponsiveHeading Component

A component for responsive headings that scale appropriately across viewports.

```tsx
import { ResponsiveHeading } from '@/components/ui/responsive-typography';

// H1 - Main page title
<ResponsiveHeading level={1}>
  Main Page Title
</ResponsiveHeading>

// H2 - Section heading
<ResponsiveHeading level={2}>
  Section Heading
</ResponsiveHeading>

// H3 - Subsection heading
<ResponsiveHeading level={3}>
  Subsection Heading
</ResponsiveHeading>
```

**Heading Scales:**
- `h1`: text-2xl → md:text-4xl → lg:text-5xl
- `h2`: text-xl → md:text-3xl → lg:text-4xl
- `h3`: text-lg → md:text-2xl → lg:text-3xl
- `h4`: text-base → md:text-xl → lg:text-2xl
- `h5`: text-sm → md:text-lg → lg:text-xl
- `h6`: text-sm → md:text-base → lg:text-lg

### Typography Utility Classes

For direct className usage without components:

```tsx
// Body text
<p className="text-sm md:text-base leading-relaxed">
  Responsive body text
</p>

// Heading
<h1 className="text-2xl md:text-4xl lg:text-5xl font-bold leading-tight">
  Responsive heading
</h1>
```

## Spacing Utilities

### ResponsiveStack Component

A component for stacking elements with responsive spacing.

```tsx
import { ResponsiveStack } from '@/components/ui/responsive-spacing';

// Vertical stack (default)
<ResponsiveStack spacing="md">
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
</ResponsiveStack>

// Horizontal stack
<ResponsiveStack direction="horizontal" spacing="sm">
  <button>Button 1</button>
  <button>Button 2</button>
</ResponsiveStack>

// Large spacing
<ResponsiveStack spacing="lg">
  <section>Section 1</section>
  <section>Section 2</section>
</ResponsiveStack>
```

**Spacing Sizes:**
- `xs`: gap-1 → md:gap-2 → lg:gap-3
- `sm`: gap-2 → md:gap-3 → lg:gap-4
- `md`: gap-2 → md:gap-4 → lg:gap-6 (default)
- `lg`: gap-4 → md:gap-6 → lg:gap-8
- `xl`: gap-6 → md:gap-8 → lg:gap-10

### ResponsiveSpacer Component

A component for creating responsive vertical or horizontal space.

```tsx
import { ResponsiveSpacer } from '@/components/ui/responsive-spacing';

// Medium vertical space
<ResponsiveSpacer size="md" />

// Large vertical space
<ResponsiveSpacer size="lg" />

// Small vertical space
<ResponsiveSpacer size="sm" />
```

### Spacing Utility Classes

For direct className usage:

```tsx
// Gap (for flex/grid containers)
<div className="flex gap-2 md:gap-4 lg:gap-6">
  <div>Item 1</div>
  <div>Item 2</div>
</div>

// Padding
<div className="p-4 md:p-6 lg:p-8">
  Content with responsive padding
</div>

// Margin
<div className="m-4 md:m-6 lg:m-8">
  Content with responsive margin
</div>

// Vertical spacing
<div className="space-y-2 md:space-y-4 lg:space-y-6">
  <div>Item 1</div>
  <div>Item 2</div>
</div>
```

## Helper Functions

```tsx
import {
  getResponsiveGap,
  getResponsivePadding,
  getResponsiveMargin,
} from '@/components/ui/responsive-spacing';

// Get responsive gap class
const gapClass = getResponsiveGap('md'); // "gap-2 md:gap-4 lg:gap-6"

// Get responsive padding class
const paddingClass = getResponsivePadding('lg'); // "p-6 md:p-8 lg:p-10"

// Get responsive margin class
const marginClass = getResponsiveMargin('sm'); // "m-2 md:m-3 lg:m-4"
```

## Usage Examples

### Dashboard Card with Responsive Typography and Spacing

```tsx
import { ResponsiveHeading, ResponsiveText } from '@/components/ui/responsive-typography';
import { ResponsiveStack } from '@/components/ui/responsive-spacing';
import { Card, CardHeader, CardContent } from '@/components/ui/card';

function DashboardCard() {
  return (
    <Card className="p-4 md:p-6 lg:p-8">
      <CardHeader>
        <ResponsiveHeading level={2}>
          Dashboard Overview
        </ResponsiveHeading>
      </CardHeader>
      <CardContent>
        <ResponsiveStack spacing="md">
          <ResponsiveText>
            This is the main dashboard content with responsive typography.
          </ResponsiveText>
          <ResponsiveText size="sm">
            Secondary information with smaller text.
          </ResponsiveText>
        </ResponsiveStack>
      </CardContent>
    </Card>
  );
}
```

### Form with Responsive Spacing

```tsx
import { ResponsiveStack } from '@/components/ui/responsive-spacing';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

function ResponsiveForm() {
  return (
    <form>
      <ResponsiveStack spacing="md">
        <div>
          <label className="text-sm md:text-base">Name</label>
          <Input />
        </div>
        <div>
          <label className="text-sm md:text-base">Email</label>
          <Input type="email" />
        </div>
        <Button type="submit">Submit</Button>
      </ResponsiveStack>
    </form>
  );
}
```

### Landing Page Hero with Responsive Typography

```tsx
import { ResponsiveHeading, ResponsiveText } from '@/components/ui/responsive-typography';
import { ResponsiveSpacer } from '@/components/ui/responsive-spacing';

function HeroSection() {
  return (
    <section className="p-4 md:p-6 lg:p-8">
      <ResponsiveHeading level={1}>
        Welcome to Our Platform
      </ResponsiveHeading>
      <ResponsiveSpacer size="md" />
      <ResponsiveText size="lg">
        Build amazing applications with our responsive design system.
      </ResponsiveText>
      <ResponsiveSpacer size="lg" />
      <button className="px-6 py-3">Get Started</button>
    </section>
  );
}
```

## Breakpoints

The utilities use Tailwind's default breakpoints:
- **Mobile**: < 768px (base styles)
- **Tablet**: 768px - 1024px (`md:` prefix)
- **Desktop**: ≥ 1024px (`lg:` prefix)

## Line Heights

All typography utilities include appropriate line heights for readability:
- **Body text**: `leading-relaxed` (1.625)
- **Headings**: `leading-tight` (1.25) for h1-h2, `leading-snug` (1.375) for h3-h4, `leading-normal` (1.5) for h5-h6

## Vertical Rhythm

The spacing utilities maintain consistent vertical rhythm by using a progressive scale:
- Mobile: Smaller spacing (gap-2, p-4)
- Tablet: Medium spacing (gap-4, p-6)
- Desktop: Larger spacing (gap-6, p-8)

This ensures content is neither too cramped on mobile nor too sparse on desktop.

## Best Practices

1. **Use components for consistency**: Prefer `ResponsiveText` and `ResponsiveHeading` over manual classes
2. **Choose appropriate spacing**: Use `md` for most cases, `sm` for tight layouts, `lg` for spacious layouts
3. **Maintain hierarchy**: Use proper heading levels (h1 → h2 → h3) for accessibility
4. **Test at all breakpoints**: Verify typography and spacing at mobile, tablet, and desktop sizes
5. **Combine with other responsive utilities**: Use alongside ResponsiveGrid, ResponsiveContainer, etc.

## Migration Guide

To update existing components to use responsive typography and spacing:

### Before:
```tsx
<div className="space-y-4">
  <h1 className="text-2xl font-bold">Title</h1>
  <p className="text-sm">Content</p>
</div>
```

### After:
```tsx
<ResponsiveStack spacing="md">
  <ResponsiveHeading level={1}>Title</ResponsiveHeading>
  <ResponsiveText>Content</ResponsiveText>
</ResponsiveStack>
```

## Testing

The responsive utilities are tested to ensure:
- Typography scales correctly at all breakpoints
- Spacing maintains consistent vertical rhythm
- Line heights provide good readability
- Components render with correct HTML semantics

See test files:
- `components/ui/responsive-typography.test.tsx`
- `components/ui/responsive-spacing.test.tsx`

## Related Components

- `ResponsiveContainer`: Responsive padding and max-width
- `ResponsiveGrid`: Responsive grid layouts
- `ResponsiveForm`: Responsive form layouts
- `ResponsiveTable`: Responsive table transformations
- `ResponsiveModal`: Responsive modal behavior

## Support

For questions or issues with responsive typography and spacing utilities, please refer to:
- Design document: `.kiro/specs/responsive-design/design.md`
- Requirements: `.kiro/specs/responsive-design/requirements.md`
- Tasks: `.kiro/specs/responsive-design/tasks.md`
