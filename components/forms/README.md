# Responsive Form Components

This directory contains responsive form components that adapt to different screen sizes following mobile-first design principles.

## Components

### ResponsiveForm

A wrapper component that provides responsive form layouts with configurable column behavior.

**Props:**
- `children`: React.ReactNode - Form fields to render
- `layout`: 'single' | 'double' | 'auto' (default: 'auto') - Layout mode
- `className`: string (optional) - Additional CSS classes

**Layout Modes:**

1. **single**: Always single column
   - Use for: Full-width fields like addresses, text areas, or when you want consistent stacking
   - Classes: `flex flex-col gap-4`

2. **double**: Responsive two-column grid
   - Mobile (< 768px): Single column
   - Tablet/Desktop (≥ 768px): Two columns
   - Classes: `grid grid-cols-1 md:grid-cols-2 gap-4`

3. **auto**: Intelligent layout (currently same as double)
   - Future enhancement: Could analyze field types and adjust layout automatically
   - Classes: `grid grid-cols-1 md:grid-cols-2 gap-4`

## Usage

```tsx
import { ResponsiveForm } from "@/components/forms";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";

function MyForm() {
  const form = useForm();

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        {/* Two-column layout on tablet/desktop */}
        <ResponsiveForm layout="double">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First Name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </ResponsiveForm>

        {/* Full-width button on mobile, auto-width on desktop */}
        <Button type="submit" className="w-full md:w-auto">
          Submit
        </Button>
      </form>
    </Form>
  );
}
```

## Form Field Enhancements

The following UI components have been enhanced for responsive design:

### Input Component (`components/ui/input.tsx`)
- **Height**: Changed from `h-10` (40px) to `h-11` (44px) for better touch targets
- **Validates**: Requirements 5.3 (minimum 44px height for touch targets)

### Button Component (`components/ui/button.tsx`)
- **Default height**: Changed from `h-10` to `h-11` (44px)
- **Icon size**: Changed from `h-10 w-10` to `h-11 w-11`
- **Responsive width**: Add `w-full md:w-auto` class for mobile-first button sizing
- **Validates**: Requirements 5.3, 5.6 (minimum height and responsive width)

### FormMessage Component (`components/ui/form.tsx`)
- **Min-height**: Added `min-h-[20px]` to reserve space and prevent layout shifts
- **Always renders**: Changed to always render (even when empty) to maintain consistent spacing
- **Validates**: Requirements 5.5 (error messages don't break layout)

### FormItem Component (`components/ui/form.tsx`)
- **Spacing**: Maintains `space-y-2` for labels above inputs
- **Validates**: Requirements 5.4 (labels above inputs on mobile)

## Responsive Button Pattern

For buttons that should be full-width on mobile and auto-width on desktop:

```tsx
<Button className="w-full md:w-auto">
  Submit
</Button>
```

## Testing

Unit tests are located in `tests/unit/components/`:
- `responsive-form.test.tsx` - Tests for ResponsiveForm component
- `form-enhancements.test.tsx` - Tests for Input, Button, and FormMessage enhancements

Run tests:
```bash
npm test -- tests/unit/components
```

## Requirements Validation

This implementation validates the following requirements from the responsive design spec:

- **Requirement 5.1**: Forms stack vertically on mobile (< 768px)
- **Requirement 5.2**: Forms use multi-column grid on tablet/desktop (md:grid-cols-2)
- **Requirement 5.3**: Input fields have minimum 44px height for touch targets
- **Requirement 5.4**: Labels positioned above inputs on mobile
- **Requirement 5.5**: Error messages don't break layout on small screens
- **Requirement 5.6**: Buttons are full-width on mobile, auto-width on larger screens

## Examples

See `responsive-form-example.tsx` for a complete working example demonstrating:
- Multiple ResponsiveForm sections with different layouts
- Integration with react-hook-form
- Responsive button sizing
- Proper form validation and error handling
