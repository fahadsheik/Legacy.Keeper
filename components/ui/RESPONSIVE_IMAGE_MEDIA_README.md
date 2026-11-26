# Responsive Image and Media Components

This module provides responsive image and media components that handle aspect ratio preservation, lazy loading, error handling, and responsive sizing across all viewports.

## Components

### ResponsiveImage

A responsive image component with aspect ratio preservation, lazy loading, and error handling.

**Features:**
- Maintains aspect ratio to prevent layout shift
- Lazy loading for below-the-fold images (enabled by default)
- Error handling with fallback support
- Responsive sizing across all viewports
- Loading state with skeleton animation

**Props:**
- `src` (string, required): Image source URL
- `alt` (string, required): Alternative text for accessibility
- `aspectRatio` (string, optional): Aspect ratio (e.g., "16/9", "4/3", "1/1")
- `lazy` (boolean, optional): Enable lazy loading (default: true)
- `fallback` (string | ReactNode, optional): Fallback image URL or element
- `onError` (function, optional): Callback when image fails to load
- `containerClassName` (string, optional): Additional classes for container
- All other Next.js Image props are supported

**Examples:**

```tsx
import { ResponsiveImage } from "@/components/ui/responsive-image-media";

// Basic usage with aspect ratio
<ResponsiveImage
  src="/hero.jpg"
  alt="Hero image"
  aspectRatio="16/9"
/>

// With fallback image
<ResponsiveImage
  src="/profile.jpg"
  alt="User profile"
  aspectRatio="1/1"
  fallback="/placeholder.jpg"
/>

// With custom fallback element
<ResponsiveImage
  src="/banner.jpg"
  alt="Banner"
  aspectRatio="21/9"
  fallback={
    <div className="flex items-center justify-center h-full bg-muted">
      <ImageIcon className="h-12 w-12 text-muted-foreground" />
    </div>
  }
/>

// Disable lazy loading for above-the-fold images
<ResponsiveImage
  src="/hero.jpg"
  alt="Hero image"
  aspectRatio="16/9"
  lazy={false}
  priority
/>

// With error handling
<ResponsiveImage
  src="/image.jpg"
  alt="Image"
  aspectRatio="4/3"
  onError={(e) => {
    console.error("Failed to load image:", e);
    // Send to error tracking service
  }}
/>
```

### ResponsiveAvatar

A responsive avatar component with automatic sizing based on viewport.

**Features:**
- Responsive sizing (smaller on mobile, larger on desktop)
- Error handling with fallback support
- Lazy loading by default
- Circular shape with proper aspect ratio

**Props:**
- `src` (string, optional): Avatar image source URL
- `alt` (string, required): Alternative text for accessibility
- `fallback` (ReactNode, optional): Fallback element when image fails or no src
- `size` ("sm" | "md" | "lg" | "xl", optional): Size variant (default: "md")
  - sm: 32px mobile, 36px desktop
  - md: 40px mobile, 48px desktop
  - lg: 48px mobile, 64px desktop
  - xl: 64px mobile, 80px desktop
- `className` (string, optional): Additional classes
- `onError` (function, optional): Callback when image fails to load

**Examples:**

```tsx
import { ResponsiveAvatar } from "@/components/ui/responsive-image-media";
import { UserIcon } from "lucide-react";

// Basic usage
<ResponsiveAvatar
  src="/avatar.jpg"
  alt="User avatar"
  size="md"
/>

// With fallback icon
<ResponsiveAvatar
  src="/avatar.jpg"
  alt="User avatar"
  size="lg"
  fallback={<UserIcon className="h-6 w-6 text-muted-foreground" />}
/>

// Without src (shows fallback immediately)
<ResponsiveAvatar
  alt="Guest user"
  size="sm"
  fallback={<UserIcon className="h-4 w-4 text-muted-foreground" />}
/>

// Different sizes
<div className="flex items-center gap-4">
  <ResponsiveAvatar src="/avatar.jpg" alt="User" size="sm" />
  <ResponsiveAvatar src="/avatar.jpg" alt="User" size="md" />
  <ResponsiveAvatar src="/avatar.jpg" alt="User" size="lg" />
  <ResponsiveAvatar src="/avatar.jpg" alt="User" size="xl" />
</div>
```

### ResponsiveMediaContainer

A container component for videos and embedded media with responsive aspect ratio.

**Features:**
- Maintains responsive aspect ratio across all viewports
- Ensures embedded media (iframe, video) scales properly
- Prevents layout shift during loading
- Rounded corners by default

**Props:**
- `children` (ReactNode, required): Media element (iframe, video, etc.)
- `aspectRatio` (string, optional): Aspect ratio (default: "16/9")
- `className` (string, optional): Additional classes

**Examples:**

```tsx
import { ResponsiveMediaContainer, ASPECT_RATIOS } from "@/components/ui/responsive-image-media";

// YouTube embed
<ResponsiveMediaContainer aspectRatio="16/9">
  <iframe
    src="https://www.youtube.com/embed/dQw4w9WgXcQ"
    title="YouTube video"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    allowFullScreen
  />
</ResponsiveMediaContainer>

// Vimeo embed
<ResponsiveMediaContainer aspectRatio="16/9">
  <iframe
    src="https://player.vimeo.com/video/123456789"
    title="Vimeo video"
    allow="autoplay; fullscreen; picture-in-picture"
    allowFullScreen
  />
</ResponsiveMediaContainer>

// Using aspect ratio presets
<ResponsiveMediaContainer aspectRatio={ASPECT_RATIOS.WIDESCREEN}>
  <iframe src="..." title="Video" />
</ResponsiveMediaContainer>

// Custom aspect ratio
<ResponsiveMediaContainer aspectRatio="21/9">
  <iframe src="..." title="Ultrawide video" />
</ResponsiveMediaContainer>
```

### ResponsiveVideo

A responsive video component with aspect ratio preservation.

**Features:**
- Maintains responsive aspect ratio
- Supports multiple video sources
- Poster image support
- Native video controls
- Object-fit cover for proper scaling

**Props:**
- `aspectRatio` (string, optional): Aspect ratio (default: "16/9")
- `src` (string, optional): Video source URL
- `sources` (array, optional): Array of video sources with type
- `poster` (string, optional): Poster image URL
- `containerClassName` (string, optional): Additional classes for container
- All other HTML video attributes are supported

**Examples:**

```tsx
import { ResponsiveVideo } from "@/components/ui/responsive-image-media";

// Basic usage
<ResponsiveVideo
  src="/video.mp4"
  poster="/poster.jpg"
  controls
  aspectRatio="16/9"
/>

// Multiple sources for browser compatibility
<ResponsiveVideo
  aspectRatio="16/9"
  poster="/poster.jpg"
  sources={[
    { src: "/video.mp4", type: "video/mp4" },
    { src: "/video.webm", type: "video/webm" },
    { src: "/video.ogv", type: "video/ogg" }
  ]}
  controls
  autoPlay
  muted
  loop
/>

// Square video
<ResponsiveVideo
  src="/square-video.mp4"
  aspectRatio="1/1"
  controls
/>
```

### ResponsiveIframe

A responsive iframe component for embedded content.

**Features:**
- Maintains responsive aspect ratio
- Properly scales embedded content
- Loading state with skeleton animation
- Rounded corners by default

**Props:**
- `aspectRatio` (string, optional): Aspect ratio (default: "16/9")
- `containerClassName` (string, optional): Additional classes for container
- All other HTML iframe attributes are supported

**Examples:**

```tsx
import { ResponsiveIframe } from "@/components/ui/responsive-image-media";

// YouTube embed
<ResponsiveIframe
  src="https://www.youtube.com/embed/dQw4w9WgXcQ"
  title="YouTube video"
  aspectRatio="16/9"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
  allowFullScreen
/>

// Google Maps embed
<ResponsiveIframe
  src="https://www.google.com/maps/embed?pb=..."
  title="Google Maps"
  aspectRatio="4/3"
  loading="lazy"
/>

// Custom embed
<ResponsiveIframe
  src="https://example.com/embed"
  title="Custom embed"
  aspectRatio="21/9"
/>
```

## Aspect Ratio Presets

The module exports common aspect ratio presets:

```tsx
import { ASPECT_RATIOS } from "@/components/ui/responsive-image-media";

ASPECT_RATIOS.SQUARE      // "1/1"
ASPECT_RATIOS.PORTRAIT    // "3/4"
ASPECT_RATIOS.LANDSCAPE   // "4/3"
ASPECT_RATIOS.WIDESCREEN  // "16/9"
ASPECT_RATIOS.ULTRAWIDE   // "21/9"
ASPECT_RATIOS.CINEMA      // "2.39/1"
```

## Requirements Validation

These components validate the following requirements from the responsive design spec:

### Requirement 9.1: Image Sizing for Mobile
- ResponsiveImage and ResponsiveAvatar automatically scale based on viewport
- Avatar component has responsive size variants (smaller on mobile)

### Requirement 9.2: Image Aspect Ratio Preservation
- All components maintain aspect ratio using CSS aspect-ratio property
- Prevents layout shift during image loading

### Requirement 9.3: Responsive Avatar Sizing
- ResponsiveAvatar component with size variants
- Automatically adjusts dimensions based on viewport (sm:h-12 vs h-10)

### Requirement 9.4: Image Lazy Loading
- ResponsiveImage has lazy loading enabled by default
- Can be disabled for above-the-fold images with `lazy={false}`

### Requirement 9.5: Media Aspect Ratio Preservation
- ResponsiveMediaContainer, ResponsiveVideo, and ResponsiveIframe maintain aspect ratios
- Ensures embedded media scales properly across all viewports

### Requirement 14.1: Lazy Loading for Performance
- Images use `loading="lazy"` attribute by default
- Reduces initial page load time on mobile devices

### Requirement 14.4: Appropriate Image Sizes
- Next.js Image component automatically serves optimized images
- Responsive sizing ensures appropriate dimensions for each viewport

## Error Handling

All components include comprehensive error handling:

1. **Image Load Failures**: 
   - Fallback image or element displayed
   - Error logged to console for monitoring
   - Optional onError callback for custom handling

2. **Missing Sources**:
   - ResponsiveAvatar shows fallback when no src provided
   - ResponsiveVideo shows "not supported" message

3. **Layout Preservation**:
   - Aspect ratio containers prevent layout shift even on error
   - Loading states maintain space during load

## Accessibility

All components follow accessibility best practices:

- Required `alt` text for images
- Required `title` attribute for iframes
- Semantic HTML elements
- Proper ARIA attributes where needed
- Keyboard navigation support for video controls

## Performance

These components are optimized for performance:

- Lazy loading by default for below-the-fold content
- Next.js Image optimization (automatic WebP, responsive sizes)
- Skeleton loading states prevent layout shift
- Efficient re-renders with React.memo where appropriate

## Browser Support

These components work across all modern browsers:

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

The `aspect-ratio` CSS property is used, which is supported in all modern browsers. For older browsers, a polyfill may be needed.

## Migration Guide

### From Standard img Tags

**Before:**
```tsx
<img src="/image.jpg" alt="Image" className="w-full" />
```

**After:**
```tsx
<ResponsiveImage
  src="/image.jpg"
  alt="Image"
  aspectRatio="16/9"
  fill
/>
```

### From Next.js Image

**Before:**
```tsx
<Image
  src="/image.jpg"
  alt="Image"
  width={800}
  height={450}
  loading="lazy"
/>
```

**After:**
```tsx
<ResponsiveImage
  src="/image.jpg"
  alt="Image"
  aspectRatio="16/9"
  lazy={true}
/>
```

### From Standard Avatar

**Before:**
```tsx
<Avatar>
  <AvatarImage src="/avatar.jpg" alt="User" />
  <AvatarFallback><UserIcon /></AvatarFallback>
</Avatar>
```

**After:**
```tsx
<ResponsiveAvatar
  src="/avatar.jpg"
  alt="User"
  size="md"
  fallback={<UserIcon />}
/>
```

## Testing

These components are designed to be easily testable:

```tsx
import { render, screen } from '@testing-library/react';
import { ResponsiveImage } from '@/components/ui/responsive-image-media';

test('renders image with alt text', () => {
  render(<ResponsiveImage src="/test.jpg" alt="Test image" />);
  expect(screen.getByAltText('Test image')).toBeInTheDocument();
});

test('shows fallback on error', () => {
  render(
    <ResponsiveImage
      src="/invalid.jpg"
      alt="Test"
      fallback={<div>Fallback</div>}
    />
  );
  // Trigger error event
  const img = screen.getByAltText('Test');
  fireEvent.error(img);
  expect(screen.getByText('Fallback')).toBeInTheDocument();
});
```

## Related Components

- `ResponsiveTable`: For responsive data tables
- `ResponsiveModal`: For responsive modals and dialogs
- `ResponsiveForm`: For responsive form layouts
- `ResponsiveGrid`: For responsive grid layouts
