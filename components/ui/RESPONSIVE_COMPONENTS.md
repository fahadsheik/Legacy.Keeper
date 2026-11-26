# Responsive Data Display Components

This document describes the responsive data display components implemented for the responsive design specification.

## Overview

Two components have been enhanced/created to support responsive design:

1. **Card Component** - Enhanced with responsive padding and text sizing
2. **ResponsiveTable Component** - New component that transforms between table and card layouts

## Card Component Enhancements

### Location
`components/ui/card.tsx`

### Changes Made

#### Responsive Padding
All Card sub-components now use responsive padding:
- **Mobile (< 640px)**: `p-4` (16px)
- **Desktop (≥ 640px)**: `p-6` (24px)

**Affected Components:**
- `CardHeader`: `p-4 sm:p-6`
- `CardContent`: `p-4 sm:p-6 pt-0`
- `CardFooter`: `p-4 sm:p-6 pt-0`

#### Responsive Text Sizing
`CardTitle` now scales based on viewport:
- **Mobile (< 640px)**: `text-lg` (18px)
- **Tablet (640px - 1024px)**: `text-xl` (20px)
- **Desktop (≥ 1024px)**: `text-2xl` (24px)

### Backward Compatibility
All changes maintain backward compatibility. Existing usage will automatically benefit from responsive enhancements. Custom `className` props can still override default styles.

### Requirements Validated
- **Requirement 3.4**: Responsive content padding
- **Requirement 10.1**: Responsive typography scaling

---

## ResponsiveTable Component

### Location
`components/ui/responsive-table.tsx`

### Features

#### 1. Viewport-Based Rendering
- **Mobile (< 768px)**: Card-based layout
- **Tablet/Desktop (≥ 768px)**: Standard table with horizontal scroll

#### 2. Essential Column Prioritization
On mobile, only essential columns are shown by default:
```typescript
const columns: ColumnDef<T>[] = [
  {
    id: 'name',
    header: 'Name',
    cell: (item) => item.name,
    essential: true, // Shown on mobile
  },
  {
    id: 'details',
    header: 'Details',
    cell: (item) => item.details,
    essential: false, // Hidden on mobile by default
  },
];
```

#### 3. Expand/Detail View
Hidden columns can be revealed on mobile via an expand button:
- Minimum touch target size: 44px (h-11)
- Toggle between "Show more details" and "Show less"
- Smooth expansion with proper spacing

#### 4. Horizontal Scroll Indicators
On tablet/desktop, when table content exceeds viewport width:
- Left shadow appears when scrolled right
- Right shadow appears when content extends beyond viewport
- Shadows use gradient for smooth visual effect

#### 5. Custom Mobile Renderer
Optionally provide a custom card renderer for mobile:
```typescript
<ResponsiveTable
  data={users}
  columns={columns}
  mobileCardRenderer={(user) => (
    <div>
      <h3>{user.name}</h3>
      <p>{user.email}</p>
    </div>
  )}
/>
```

### API Reference

#### Props

```typescript
interface ResponsiveTableProps<T> {
  // Required
  data: T[];                              // Array of data items
  columns: ColumnDef<T>[];                // Column definitions
  
  // Optional
  mobileCardRenderer?: (item: T, index: number) => React.ReactNode;
  essentialColumns?: string[];            // Column IDs to show on mobile
  className?: string;                     // Container className
  mobileCardClassName?: string;           // Mobile card className
  enableExpand?: boolean;                 // Enable expand/collapse (default: true)
  keyExtractor?: (item: T, index: number) => string;
}

interface ColumnDef<T> {
  id: string;                             // Unique column identifier
  header: string;                         // Column header label
  cell: (item: T) => React.ReactNode;     // Cell renderer function
  essential?: boolean;                    // Show on mobile (default: false)
  className?: string;                     // Column className
}
```

### Usage Examples

#### Basic Usage
```typescript
import { ResponsiveTable, ColumnDef } from '@/components/ui/responsive-table';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

const columns: ColumnDef<User>[] = [
  {
    id: 'name',
    header: 'Name',
    cell: (user) => user.name,
    essential: true,
  },
  {
    id: 'email',
    header: 'Email',
    cell: (user) => user.email,
    essential: true,
  },
  {
    id: 'role',
    header: 'Role',
    cell: (user) => user.role,
    essential: false,
  },
];

function UserTable() {
  return (
    <ResponsiveTable
      data={users}
      columns={columns}
      enableExpand={true}
    />
  );
}
```

#### With Custom Mobile Renderer
```typescript
<ResponsiveTable
  data={users}
  columns={columns}
  mobileCardRenderer={(user) => (
    <div className="space-y-2">
      <h3 className="font-semibold">{user.name}</h3>
      <p className="text-sm text-muted-foreground">{user.email}</p>
      <Badge>{user.role}</Badge>
    </div>
  )}
/>
```

#### Specify Essential Columns by ID
```typescript
<ResponsiveTable
  data={users}
  columns={columns}
  essentialColumns={['name', 'status']}
  enableExpand={true}
/>
```

### Requirements Validated

- **Requirement 4.1**: Table transforms to card layout on mobile
- **Requirement 4.2**: Horizontal scroll with visual indicators
- **Requirement 4.3**: Essential column prioritization
- **Requirement 4.4**: Expand/detail view for hidden columns
- **Requirement 11.3**: Dashboard table responsiveness
- **Requirement 12.4**: Operations page table scroll indicators

### Touch Target Compliance

All interactive elements meet the minimum 44x44px touch target requirement:
- Expand/collapse button: `h-11` (44px)
- Action buttons within cards: Use Button component with appropriate sizing

---

## Testing

### Test Files
- `components/ui/card.test.tsx` - Card component tests
- `components/ui/responsive-table.test.tsx` - ResponsiveTable component tests

### Test Coverage
- ✅ Card responsive padding
- ✅ Card responsive text sizing
- ✅ Card backward compatibility
- ✅ ResponsiveTable desktop table rendering
- ✅ ResponsiveTable mobile card rendering
- ✅ Essential column filtering
- ✅ Expand/collapse functionality
- ✅ Custom mobile renderer
- ✅ Touch target size compliance
- ✅ Empty state handling

### Running Tests
```bash
npx vitest run components/ui/card.test.tsx components/ui/responsive-table.test.tsx
```

**Test Results**: 24/24 tests passing ✅

---

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

---

## Accessibility

### ARIA Support
- Proper semantic HTML (table, th, td on desktop)
- Card structure with proper heading hierarchy on mobile
- Focus management for interactive elements

### Keyboard Navigation
- All interactive elements are keyboard accessible
- Tab order follows logical flow
- Expand/collapse buttons respond to Enter/Space

### Screen Reader Support
- Table headers properly associated with cells
- Card labels clearly identify content
- Button labels describe actions ("Show more details", "Show less")

---

## Performance Considerations

### Optimizations
1. **useMediaQuery hook**: Debounced resize events (100ms)
2. **Scroll indicators**: Event listeners cleaned up on unmount
3. **Memoization**: Essential/hidden columns computed once
4. **Conditional rendering**: Only render necessary DOM elements

### Best Practices
- Keep data arrays reasonably sized (< 1000 rows)
- Use pagination for large datasets
- Implement virtual scrolling for very large tables
- Lazy load data when possible

---

## Migration Guide

### Existing Table Components

To migrate existing table components to ResponsiveTable:

1. **Define your data type**:
```typescript
interface MyData {
  id: number;
  field1: string;
  field2: string;
}
```

2. **Convert to column definitions**:
```typescript
const columns: ColumnDef<MyData>[] = [
  {
    id: 'field1',
    header: 'Field 1',
    cell: (item) => item.field1,
    essential: true, // Show on mobile
  },
  // ... more columns
];
```

3. **Replace table component**:
```typescript
// Before
<Table>
  <TableHeader>...</TableHeader>
  <TableBody>...</TableBody>
</Table>

// After
<ResponsiveTable
  data={myData}
  columns={columns}
  enableExpand={true}
/>
```

### Existing Card Components

No migration needed! Existing Card components will automatically use responsive padding and text sizing.

If you need to override the responsive behavior:
```typescript
<CardHeader className="p-8"> {/* Fixed padding */}
  <CardTitle className="text-3xl"> {/* Fixed text size */}
    Title
  </CardTitle>
</CardHeader>
```

---

## Future Enhancements

Potential improvements for future iterations:

1. **Sorting**: Add column sorting functionality
2. **Filtering**: Built-in filter UI for columns
3. **Selection**: Row selection with checkboxes
4. **Pagination**: Built-in pagination controls
5. **Export**: Export to CSV/Excel functionality
6. **Virtualization**: Virtual scrolling for large datasets
7. **Sticky Headers**: Sticky table headers on scroll
8. **Column Resizing**: Draggable column width adjustment

---

## Support

For questions or issues:
1. Check the example file: `components/ui/responsive-table.example.tsx`
2. Review test files for usage patterns
3. Refer to the design document: `.kiro/specs/responsive-design/design.md`

---

**Last Updated**: 2024
**Version**: 1.0.0
**Status**: Production Ready ✅
