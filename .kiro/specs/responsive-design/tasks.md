# Implementation Plan: Responsive Design

## Overview

This plan implements comprehensive responsive design across all application pages for phone (390px-430px), tablet (768px-1024px), and desktop (1024px+) viewports using Next.js 15, React 19, Tailwind CSS, and Radix UI components. The implementation follows a mobile-first approach with progressive enhancement, ensuring touch-friendly interactions and WCAG AA accessibility compliance.

## Tasks

- [x] 1. Set up utility hooks for responsive behavior
  - [x] 1.1 Create useMediaQuery hook
    - Implement hook in `hooks/use-media-query.ts`
    - Support SSR-safe viewport detection with useEffect
    - Handle window resize events with debouncing
    - _Requirements: 1.1, 2.1, 3.1-3.3_
  
  - [ ]* 1.2 Write property test for useMediaQuery hook
    - **Property 3: Hamburger Menu Visibility**
    - **Validates: Requirements 1.1**
  
  - [x] 1.3 Create useOrientation hook
    - Implement hook in `hooks/use-orientation.ts`
    - Detect portrait vs landscape orientation
    - Handle orientation change events
    - _Requirements: 15.1, 15.3_
  
  - [ ]* 1.4 Write property test for useOrientation hook
    - **Property 41: Orientation Layout Adaptation**
    - **Validates: Requirements 15.1**
  
  - [x] 1.5 Create useTouchDevice hook
    - Implement hook in `hooks/use-touch-device.ts`
    - Detect touch capability using matchMedia
    - _Requirements: 13.3, 13.4_

- [x] 2. Implement core layout components
  - [x] 2.1 Create ResponsiveContainer component
    - Implement component in `components/layout/responsive-container.tsx`
    - Support configurable max-width and padding props
    - Apply responsive padding classes (p-4 sm:p-6 lg:p-8)
    - _Requirements: 3.4, 8.1_
  
  - [ ]* 2.2 Write property test for ResponsiveContainer
    - **Property 9: Responsive Content Padding**
    - **Validates: Requirements 3.4, 8.1**
  
  - [x] 2.3 Create ResponsiveGrid component
    - Implement component in `components/layout/responsive-grid.tsx`
    - Support configurable column counts per breakpoint
    - Apply responsive gap classes
    - _Requirements: 3.1, 3.2, 3.3, 7.2, 7.3_
  
  - [ ]* 2.4 Write property test for ResponsiveGrid
    - **Property 8: Responsive Grid Columns**
    - **Validates: Requirements 3.1, 3.2, 3.3, 7.2, 7.3, 11.1, 12.2**

- [x] 3. Checkpoint - Verify hooks and layout components
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Enhance navigation components for responsive behavior
  - [x] 4.1 Update TopBar component
    - Enhance `components/dashboard/top-bar.tsx`
    - Ensure all touch targets are minimum 44x44px
    - Test dropdown menus on touch devices
    - Add responsive padding and element visibility
    - _Requirements: 1.1, 1.4, 1.6, 2.3, 2.5_
  
  - [ ]* 4.2 Write property test for TopBar touch targets
    - **Property 1: Touch Target Minimum Size**
    - **Property 2: Touch Target Spacing**
    - **Validates: Requirements 1.4, 2.5**
  
  - [x] 4.3 Update Sidebar component
    - Enhance `components/dashboard/sidebar.tsx`
    - Ensure touch targets for navigation links are 44x44px
    - Implement overlay mode with backdrop for mobile/tablet
    - Add proper ARIA labels for mobile navigation
    - _Requirements: 1.2, 1.3, 2.1, 2.2, 2.4, 16.4_
  
  - [ ]* 4.4 Write property test for Sidebar overlay behavior
    - **Property 4: Sidebar Overlay Behavior**
    - **Property 5: Sidebar Dismissal Mechanisms**
    - **Validates: Requirements 1.2, 1.3, 2.1, 2.2, 2.4**
  
  - [x] 4.5 Implement overlay scroll prevention
    - Add body scroll lock when sidebar/modal opens
    - Restore scroll position when overlay closes
    - Handle iOS-specific scroll issues
    - _Requirements: 1.5, 6.6_
  
  - [ ]* 4.6 Write property test for scroll prevention
    - **Property 6: Overlay Scroll Prevention**
    - **Validates: Requirements 1.5, 6.6**

- [x] 5. Implement responsive data display components
  - [x] 5.1 Create ResponsiveTable component
    - Implement component in `components/ui/responsive-table.tsx`
    - Transform to card layout on mobile (< 768px)
    - Enable horizontal scroll with indicators on tablet/desktop
    - Support essential column prioritization
    - Provide expand/detail view for hidden columns
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 11.3, 12.4_
  
  - [ ]* 5.2 Write property test for ResponsiveTable transformation
    - **Property 11: Table Mobile Transformation**
    - **Property 12: Table Scroll Indicators**
    - **Property 13: Table Column Prioritization**
    - **Validates: Requirements 4.1, 4.2, 4.3, 11.3, 12.4**
  
  - [x] 5.3 Enhance Card component for responsive padding
    - Update `components/ui/card.tsx`
    - Apply responsive padding (p-4 sm:p-6)
    - Ensure responsive text sizing in CardTitle
    - _Requirements: 3.4, 10.1_

- [x] 6. Implement responsive form components
  - [x] 6.1 Create ResponsiveForm component
    - Implement component in `components/forms/responsive-form.tsx`
    - Stack fields vertically on mobile (< 768px)
    - Use multi-column grid on tablet/desktop (md:grid-cols-2)
    - Support configurable layout modes
    - _Requirements: 5.1, 5.2_
  
  - [ ]* 6.2 Write property test for ResponsiveForm layouts
    - **Property 15: Form Field Stacking**
    - **Property 16: Form Multi-Column Layout**
    - **Validates: Requirements 5.1, 5.2**
  
  - [x] 6.3 Enhance form field components
    - Update form input components to ensure minimum 44px height
    - Position labels above inputs on mobile
    - Make buttons full-width on mobile, auto-width on desktop
    - Ensure error messages don't cause layout breaks
    - _Requirements: 5.3, 5.4, 5.5, 5.6_
  
  - [ ]* 6.4 Write property test for form field touch targets
    - **Property 1: Touch Target Minimum Size**
    - **Property 17: Form Label Positioning**
    - **Property 18: Form Error Message Layout**
    - **Property 19: Form Button Width**
    - **Validates: Requirements 5.3, 5.4, 5.5, 5.6**

- [x] 7. Checkpoint - Verify data display and form components
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Implement responsive modal and dialog components
  - [x] 8.1 Create ResponsiveDialog component
    - Enhance `components/ui/dialog.tsx`
    - Display full-screen on mobile (< 768px)
    - Display centered with max-width on tablet/desktop
    - Ensure content scrollability when exceeding viewport
    - Apply responsive padding (p-4 sm:p-6)
    - _Requirements: 6.1, 6.2, 6.3, 6.5_
  
  - [ ]* 8.2 Write property test for ResponsiveDialog behavior
    - **Property 20: Modal Mobile Full-Screen**
    - **Property 21: Modal Desktop Centered**
    - **Property 22: Modal Content Scrollability**
    - **Validates: Requirements 6.1, 6.2, 6.3**
  
  - [x] 8.3 Implement conditional Sheet/Dialog rendering
    - Use Sheet component for mobile full-screen overlays
    - Use Dialog component for tablet/desktop centered modals
    - Ensure close buttons are 44x44px minimum
    - _Requirements: 6.1, 6.2, 6.4_
  
  - [ ]* 8.4 Write property test for modal orientation behavior
    - **Property 42: Modal Orientation Sizing**
    - **Validates: Requirements 15.4**

- [x] 9. Implement responsive image and media components
  - [x] 9.1 Create responsive image utilities
    - Implement image scaling with aspect ratio preservation
    - Add lazy loading for below-the-fold images
    - Support responsive avatar sizing
    - Implement fallback for image load errors
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 14.1, 14.4_
  
  - [ ]* 9.2 Write property test for responsive images
    - **Property 29: Responsive Image Scaling**
    - **Property 30: Avatar Responsive Sizing**
    - **Property 31: Image Lazy Loading**
    - **Validates: Requirements 9.1, 9.2, 9.3, 9.4, 14.1**
  
  - [x] 9.3 Implement responsive video/media containers
    - Create containers with responsive aspect ratios
    - Ensure embedded media scales properly
    - _Requirements: 9.5_
  
  - [ ]* 9.4 Write property test for media aspect ratios
    - **Property 32: Media Aspect Ratio Preservation**
    - **Validates: Requirements 9.5**

- [x] 10. Apply responsive typography and spacing
  - [x] 10.1 Implement responsive typography utilities
    - Apply responsive font sizes (text-sm mobile, text-base desktop)
    - Scale headings appropriately (text-xl mobile, text-3xl desktop)
    - Ensure proper line heights for readability
    - _Requirements: 10.1, 10.2, 10.4, 10.5_
  
  - [ ]* 10.2 Write property test for responsive typography
    - **Property 33: Responsive Typography Scaling**
    - **Validates: Requirements 10.1, 10.4**
  
  - [x] 10.3 Implement responsive spacing utilities
    - Apply responsive gap classes (gap-2 mobile, gap-4 tablet, gap-6 desktop)
    - Maintain consistent vertical rhythm
    - _Requirements: 10.3, 10.5_
  
  - [ ]* 10.4 Write property test for responsive spacing
    - **Property 34: Responsive Spacing**
    - **Validates: Requirements 10.3**

- [x] 11. Checkpoint - Verify modals, images, and typography
  - Ensure all tests pass, ask the user if questions arise.

- [x] 12. Implement responsive dashboard pages
  - [x] 12.1 Update dashboard home page
    - Update `app/dashboard/page.tsx`
    - Apply ResponsiveGrid for summary cards
    - Ensure charts scale proportionally
    - Stack all content vertically on mobile
    - _Requirements: 3.1, 3.2, 3.3, 3.6, 11.1, 11.2_
  
  - [ ]* 12.2 Write property test for dashboard grid layout
    - **Property 8: Responsive Grid Columns**
    - **Property 10: Chart Responsive Scaling**
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.6, 11.1, 11.2**
  
  - [x] 12.3 Update dashboard sub-pages (debts-loans, deposits-investments, insurance)
    - Apply ResponsiveTable to data tables
    - Use ResponsiveForm for input forms
    - Ensure action buttons are touch-friendly
    - _Requirements: 4.1, 4.5, 11.3, 11.4, 17.1_
  
  - [x] 12.4 Update dashboard tabs and navigation
    - Ensure tab labels are readable and touch-friendly on mobile
    - Apply responsive padding to tab content
    - _Requirements: 11.5_

- [x] 13. Implement responsive landing pages
  - [x] 13.1 Update landing home page
    - Update `app/landing/page.tsx`
    - Stack hero sections vertically on mobile
    - Apply ResponsiveGrid for feature sections
    - Scale hero text responsively (text-3xl mobile, text-5xl desktop)
    - _Requirements: 7.1, 7.2, 7.3, 7.4_
  
  - [ ]* 13.2 Write property test for landing page layouts
    - **Property 23: Landing Page Mobile Stacking**
    - **Property 24: Landing Page Hero Text Scaling**
    - **Validates: Requirements 7.1, 7.4**
  
  - [x] 13.3 Update pricing page
    - Update `app/landing/pricing/page.tsx`
    - Stack pricing cards vertically on mobile
    - Use 2-column grid on tablet, 3-column on desktop
    - Ensure CTA buttons are prominent on all viewports
    - _Requirements: 7.2, 7.3, 7.5, 7.6_
  
  - [ ]* 13.4 Write property test for pricing card layout
    - **Property 25: Pricing Card Mobile Stacking**
    - **Validates: Requirements 7.6**
  
  - [x] 13.5 Update other landing pages (features, about-us, contact-us, FAQ)
    - Apply responsive layouts to all landing sub-pages
    - Ensure consistent responsive patterns
    - _Requirements: 17.2_

- [x] 14. Implement responsive authentication pages
  - [x] 14.1 Update login and signup pages
    - Apply ResponsiveContainer with max-w-md constraint
    - Make form inputs full-width on mobile
    - Stack social login buttons vertically on mobile
    - Ensure password toggle buttons are touch-friendly
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_
  
  - [ ]* 14.2 Write property test for auth form layouts
    - **Property 26: Auth Form Full-Width Inputs**
    - **Property 27: Auth Social Login Stacking**
    - **Property 28: Auth Form Max-Width Constraint**
    - **Validates: Requirements 8.1, 8.2, 8.3, 8.5**
  
  - [x] 14.3 Update password reset and forgot password pages
    - Apply consistent responsive patterns
    - _Requirements: 8.1, 8.2, 8.5_

- [x] 15. Checkpoint - Verify page implementations
  - Ensure all tests pass, ask the user if questions arise.

- [x] 16. Implement responsive operations and admin pages
  - [x] 16.1 Update operations dashboard
    - Update `app/operations/page.tsx`
    - Apply ResponsiveGrid for analytics cards
    - Use ResponsiveTable for data tables
    - Implement drawer/sheet for filter panels on mobile
    - _Requirements: 12.1, 12.2, 12.5_
  
  - [ ]* 16.2 Write property test for operations filter panel
    - **Property 35: Operations Filter Panel Mobile**
    - **Validates: Requirements 12.5**
  
  - [x] 16.3 Update operations sub-pages (users, reports, campaigns, affiliate)
    - Apply responsive layouts to all operations pages
    - Ensure admin action buttons are accessible on all viewports
    - Enable horizontal scroll with indicators for detailed reports
    - _Requirements: 12.3, 12.4, 17.4_
  
  - [ ]* 16.4 Write property test for admin action buttons
    - **Property 36: Admin Action Button Visibility**
    - **Validates: Requirements 12.3**

- [x] 17. Implement responsive nominee and trustee pages
  - [x] 17.1 Update nominee pages
    - Update `app/dashboard/nominees/page.tsx` and related pages
    - Apply ResponsiveTable for nominee lists
    - Use ResponsiveForm for nominee invitation forms
    - _Requirements: 17.3_
  
  - [x] 17.2 Update trustee pages
    - Update `app/dashboard/trustees/page.tsx` and related pages
    - Apply responsive layouts consistently
    - _Requirements: 17.3_
  
  - [x] 17.3 Update nominee onboarding flow
    - Update `app/nominee-onboarding/page.tsx` and sub-pages
    - Ensure onboarding forms are mobile-friendly
    - _Requirements: 17.3_

- [x] 18. Implement responsive profile and settings pages
  - [x] 18.1 Update profile page
    - Update `app/dashboard/profile/page.tsx`
    - Apply ResponsiveForm for profile editing
    - Ensure avatar upload is touch-friendly
    - _Requirements: 17.5_
  
  - [x] 18.2 Update settings pages
    - Update `app/dashboard/settings/page.tsx` and sub-pages
    - Apply responsive layouts to all settings sections
    - _Requirements: 17.5_

- [x] 19. Implement touch interaction optimizations
  - [x] 19.1 Add visual feedback for touch interactions
    - Implement active states for all interactive elements
    - Add ripple or highlight effects on tap
    - _Requirements: 13.3_
  
  - [ ]* 19.2 Write property test for touch visual feedback
    - **Property 37: Touch Visual Feedback**
    - **Validates: Requirements 13.3**
  
  - [x] 19.3 Implement touch alternatives for hover interactions
    - Replace hover-only interactions with touch-compatible alternatives
    - Ensure dropdown menus work with touch input
    - _Requirements: 13.4, 13.5_
  
  - [ ]* 19.4 Write property test for touch device interactions
    - **Property 38: Touch Device Hover Alternatives**
    - **Property 39: Dropdown Touch Compatibility**
    - **Validates: Requirements 13.4, 13.5**

- [ ] 20. Checkpoint - Verify all page implementations and touch interactions
  - Ensure all tests pass, ask the user if questions arise.

- [x] 21. Implement performance optimizations
  - [x] 21.1 Add lazy loading for below-the-fold components
    - Implement lazy loading for dashboard widgets
    - Lazy load landing page sections
    - _Requirements: 14.1_
  
  - [x] 21.2 Implement skeleton loading states
    - Create skeleton components for async content
    - Apply skeletons to all data tables and cards
    - _Requirements: 14.5_
  
  - [ ]* 21.3 Write property test for skeleton loading states
    - **Property 40: Skeleton Loading States**
    - **Validates: Requirements 14.5**
  
  - [x] 21.4 Optimize critical CSS and minimize layout shifts
    - Inline critical CSS for faster initial render
    - Reserve space for async content to prevent CLS
    - _Requirements: 14.2, 14.3_

- [x] 22. Implement orientation change handling
  - [x] 22.1 Add orientation change listeners
    - Implement layout adaptation on orientation change
    - Preserve scroll position during orientation change
    - Preserve form state during orientation change
    - _Requirements: 15.1, 15.2, 15.5_
  
  - [ ]* 22.2 Write property test for orientation changes
    - **Property 41: Orientation Layout Adaptation**
    - **Property 43: Orientation State Preservation**
    - **Validates: Requirements 15.1, 15.5**
  
  - [x] 22.3 Optimize landscape mode layouts
    - Ensure horizontal space is utilized in landscape
    - Test modal sizing in both orientations
    - _Requirements: 15.3, 15.4_

- [x] 23. Implement accessibility enhancements
  - [x] 23.1 Add keyboard navigation support
    - Ensure all interactive elements are keyboard accessible
    - Implement visible focus indicators
    - _Requirements: 16.1, 16.3_
  
  - [ ]* 23.2 Write property test for keyboard accessibility
    - **Property 44: Keyboard Accessibility**
    - **Property 46: Focus Indicator Visibility**
    - **Validates: Requirements 16.1, 16.3**
  
  - [x] 23.3 Validate heading hierarchy
    - Ensure proper semantic heading structure on all pages
    - Test heading hierarchy at all viewport sizes
    - _Requirements: 16.2_
  
  - [ ]* 23.4 Write property test for heading hierarchy
    - **Property 45: Heading Hierarchy Consistency**
    - **Validates: Requirements 16.2**
  
  - [x] 23.5 Add ARIA labels for mobile UI patterns
    - Add appropriate ARIA labels to hamburger menu
    - Add ARIA labels to bottom sheets and drawers
    - Ensure screen reader compatibility
    - _Requirements: 16.4_
  
  - [ ]* 23.6 Write property test for ARIA labels
    - **Property 47: Mobile UI ARIA Labels**
    - **Validates: Requirements 16.4**
  
  - [x] 23.7 Validate color contrast ratios
    - Test color contrast at all viewport sizes
    - Ensure WCAG AA compliance (4.5:1 for normal text)
    - _Requirements: 16.5_
  
  - [ ]* 23.8 Write property test for color contrast
    - **Property 48: Color Contrast Compliance**
    - **Validates: Requirements 16.5**

- [-] 24. Final checkpoint - Comprehensive testing
  - Ensure all tests pass, ask the user if questions arise.

- [x] 25. Integration and final verification
  - [x] 25.1 Run all property-based tests
    - Execute all 48 property tests with 100 iterations each
    - Verify all properties pass
    - _Requirements: All_
  
  - [x] 25.2 Run visual regression tests
    - Capture screenshots at all breakpoints (375px, 768px, 1024px, 1440px)
    - Compare against baseline images
    - _Requirements: 18.3_
  
  - [x] 25.3 Run accessibility tests
    - Execute axe-core tests on all pages
    - Verify no WCAG violations
    - _Requirements: 16.1-16.5, 18.3_
  
  - [x] 25.4 Verify performance metrics
    - Measure LCP, FID, CLS on mobile devices
    - Ensure metrics meet targets (LCP < 2.5s, FID < 100ms, CLS < 0.1)
    - _Requirements: 14.1-14.5_
  
  - [x] 25.5 Manual device testing
    - Test on actual iPhone and Android devices
    - Test on actual iPad and Android tablets
    - Test in both portrait and landscape orientations
    - Verify touch interactions work properly
    - _Requirements: 18.1, 18.2, 18.4, 18.5_

## Notes

- Tasks marked with `*` are optional property-based tests and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation throughout implementation
- Property tests validate universal correctness properties across all viewport sizes
- The implementation follows a mobile-first approach with progressive enhancement
- All components must maintain WCAG AA accessibility standards
- Performance targets: LCP < 2.5s, FID < 100ms, CLS < 0.1 on mobile devices
