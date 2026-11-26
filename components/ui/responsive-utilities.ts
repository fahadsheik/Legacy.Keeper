/**
 * Responsive Utilities - Central export for all responsive design utilities
 * 
 * This module provides a unified interface for responsive typography and spacing
 * utilities that follow mobile-first design principles.
 * 
 * **Validates: Requirements 10.1, 10.2, 10.3, 10.4, 10.5**
 */

// Typography exports
export {
  ResponsiveText,
  ResponsiveHeading,
  responsiveTypographyClasses,
  type ResponsiveTextProps,
  type ResponsiveHeadingProps,
} from './responsive-typography';

// Spacing exports
export {
  ResponsiveStack,
  ResponsiveSpacer,
  responsiveSpacingClasses,
  getResponsiveGap,
  getResponsivePadding,
  getResponsiveMargin,
  type ResponsiveStackProps,
  type ResponsiveSpacerProps,
  type SpacingSize,
} from './responsive-spacing';
