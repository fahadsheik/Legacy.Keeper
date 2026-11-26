/**
 * Responsive Image and Media Components
 * 
 * This module provides responsive image and media components with:
 * - Aspect ratio preservation
 * - Lazy loading for below-the-fold content
 * - Error handling with fallback support
 * - Responsive sizing across all viewports
 * 
 * @module responsive-image-media
 */

export {
  ResponsiveImage,
  ResponsiveAvatar,
} from "./responsive-image";

export {
  ResponsiveMediaContainer,
  ResponsiveVideo,
  ResponsiveIframe,
  ASPECT_RATIOS,
} from "./responsive-media";
