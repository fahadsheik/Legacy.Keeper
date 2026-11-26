# Responsive Design - Manual Testing Checklist

## Overview
This checklist guides manual testing of the responsive design implementation across different devices and viewports. Complete each section to verify the implementation meets all requirements.

---

## 1. Device Testing Requirements

### 1.1 Phone Testing (< 768px)
**Test Devices:**
- [ ] iPhone (Safari)
- [ ] Android phone (Chrome)
- [ ] Browser DevTools at 375px width

**Orientation Testing:**
- [ ] Portrait mode
- [ ] Landscape mode
- [ ] Orientation change preserves scroll position
- [ ] Orientation change preserves form state

### 1.2 Tablet Testing (768px - 1024px)
**Test Devices:**
- [ ] iPad (Safari)
- [ ] Android tablet (Chrome)
- [ ] Browser DevTools at 768px and 1024px width

**Orientation Testing:**
- [ ] Portrait mode
- [ ] Landscape mode

### 1.3 Desktop Testing (≥ 1024px)
**Test Browsers:**
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge

**Viewport Sizes:**
- [ ] 1024px width
- [ ] 1440px width
- [ ] 1920px width

---

## 2. Navigation Testing

### 2.1 Phone Navigation (< 768px)
- [ ] Hamburger menu icon visible in top bar
- [ ] Tapping hamburger opens full-screen sidebar overlay
- [ ] Sidebar has close button (minimum 44x44px)
- [ ] Tapping backdrop dismisses sidebar
- [ ] Body scroll prevented when sidebar open
- [ ] All navigation links are touch-friendly (44x44px)
- [ ] Top bar has appropriate padding (16px horizontal)

### 2.2 Tablet Navigation (768px - 1024px)
- [ ] Hamburger menu icon visible
- [ ] Sidebar opens as overlay with semi-transparent backdrop
- [ ] Touch targets are 44x44px minimum
- [ ] Top bar remains fixed on scroll

### 2.3 Desktop Navigation (≥ 1024px)
- [ ] Sidebar always visible (not overlay)
- [ ] Top bar remains fixed on scroll
- [ ] All navigation elements accessible

---

## 3. Layout & Grid Testing

### 3.1 Dashboard Pages
**Phone (< 768px):**
- [ ] Summary cards stack vertically (1 column)
- [ ] Charts scale to fit viewport width
- [ ] Content padding is 16px (p-4)
- [ ] All content readable without horizontal scroll

**Tablet (768px - 1024px):**
- [ ] Summary cards display in 2 columns
- [ ] Charts scale proportionally
- [ ] Content padding is 24px (p-6)

**Desktop (≥ 1024px):**
- [ ] Summary cards display in 3 columns
- [ ] Charts utilize available space
- [ ] Content padding is 24px (p-6)

### 3.2 Landing Pages
**Phone (< 768px):**
- [ ] Hero sections stack vertically
- [ ] Feature cards stack vertically (1 column)
- [ ] Pricing cards stack vertically with full width
- [ ] Hero text is readable (text-3xl)
- [ ] CTA buttons are prominent

**Tablet (768px - 1024px):**
- [ ] Feature cards display in 2 columns
- [ ] Pricing cards display in 2 columns

**Desktop (≥ 1024px):**
- [ ] Feature cards display in 3 columns
- [ ] Pricing cards display in 3 columns
- [ ] Hero text scales to text-5xl

---

## 4. Data Table Testing

### 4.1 Phone Tables (< 768px)
- [ ] Tables transform to card layout OR
- [ ] Tables have horizontal scroll with indicators
- [ ] Only essential columns visible
- [ ] Expand/detail view available for hidden columns
- [ ] Action buttons accessible and touch-friendly
- [ ] Scroll shadows/indicators visible at edges

### 4.2 Tablet/Desktop Tables (≥ 768px)
- [ ] Standard table layout
- [ ] All columns visible or scrollable
- [ ] Horizontal scroll indicators if needed
- [ ] Action buttons properly sized

---

## 5. Form Testing

### 5.1 Phone Forms (< 768px)
- [ ] All fields stack vertically (1 column)
- [ ] Input fields minimum 44px height
- [ ] Labels positioned above inputs
- [ ] Buttons are full-width
- [ ] Error messages don't break layout
- [ ] Form fields are touch-friendly

### 5.2 Tablet/Desktop Forms (≥ 768px)
- [ ] Multi-column layout where appropriate (2 columns)
- [ ] Input fields minimum 44px height
- [ ] Buttons are auto-width
- [ ] Error messages display properly

### 5.3 Authentication Forms
**Phone (< 768px):**
- [ ] Form centered with padding (p-4)
- [ ] Inputs are full-width
- [ ] Social login buttons stack vertically
- [ ] Password toggle button is touch-friendly (44x44px)

**Tablet/Desktop (≥ 768px):**
- [ ] Form constrained to max-w-md
- [ ] Inputs are full-width within container
- [ ] Social login buttons display appropriately

---

## 6. Modal & Dialog Testing

### 6.1 Phone Modals (< 768px)
- [ ] Modals display full-screen or as bottom sheet
- [ ] Close button is 44x44px minimum
- [ ] Content scrollable when exceeds viewport
- [ ] Body scroll prevented when modal open
- [ ] Responsive padding (p-4)

### 6.2 Tablet/Desktop Modals (≥ 768px)
- [ ] Modals display centered with max-width
- [ ] Close button is 44x44px minimum
- [ ] Content scrollable when needed
- [ ] Body scroll prevented when modal open
- [ ] Responsive padding (p-6)

### 6.3 Orientation Testing
- [ ] Modals remain properly sized in portrait
- [ ] Modals remain properly sized in landscape
- [ ] Content remains accessible in both orientations

---

## 7. Image & Media Testing

### 7.1 Images
- [ ] Images scale proportionally (no distortion)
- [ ] Aspect ratios preserved
- [ ] Lazy loading works for below-fold images
- [ ] Fallback displays on load error

### 7.2 Avatars
**Phone (< 768px):**
- [ ] Avatars use smaller dimensions

**Tablet/Desktop (≥ 768px):**
- [ ] Avatars use larger dimensions

### 7.3 Video/Embedded Media
- [ ] Responsive aspect ratios maintained
- [ ] Media scales properly across viewports
- [ ] No horizontal overflow

---

## 8. Typography & Spacing Testing

### 8.1 Typography
**Phone (< 768px):**
- [ ] Base font size is text-sm
- [ ] Headings scale appropriately (text-xl)
- [ ] Line heights are readable
- [ ] Text doesn't overflow containers

**Desktop (≥ 1024px):**
- [ ] Base font size is text-base
- [ ] Headings scale to text-3xl
- [ ] Consistent vertical rhythm

### 8.2 Spacing
**Phone (< 768px):**
- [ ] Gap spacing is gap-2 (8px)

**Tablet (768px - 1024px):**
- [ ] Gap spacing is gap-4 (16px)

**Desktop (≥ 1024px):**
- [ ] Gap spacing is gap-6 (24px)

---

## 9. Touch Interaction Testing

### 9.1 Touch Targets
- [ ] All buttons minimum 44x44px
- [ ] All links minimum 44x44px
- [ ] All inputs minimum 44px height
- [ ] Checkboxes/radios have adequate touch area
- [ ] Minimum 8px spacing between touch targets

### 9.2 Touch Feedback
- [ ] Visual feedback on tap (active states)
- [ ] Ripple or highlight effects visible
- [ ] No hover-only interactions on touch devices
- [ ] Dropdown menus work with touch input

### 9.3 Gestures
- [ ] Swipe gestures work where implemented
- [ ] Pinch-to-zoom disabled where appropriate
- [ ] Touch scrolling smooth and responsive

---

## 10. Performance Testing

### 10.1 Mobile Performance
- [ ] Largest Contentful Paint (LCP) < 2.5s
- [ ] First Input Delay (FID) < 100ms
- [ ] Cumulative Layout Shift (CLS) < 0.1
- [ ] Below-fold components lazy load
- [ ] Images lazy load properly

### 10.2 Loading States
- [ ] Skeleton loading states display during async loading
- [ ] No layout shifts during content load
- [ ] Critical CSS loads first
- [ ] Page remains usable during loading

---

## 11. Accessibility Testing

### 11.1 Keyboard Navigation
- [ ] All interactive elements keyboard accessible
- [ ] Tab order is logical
- [ ] Focus indicators visible on all elements
- [ ] No keyboard traps

### 11.2 Screen Reader Testing
- [ ] Hamburger menu has proper ARIA label
- [ ] Bottom sheets/drawers have ARIA labels
- [ ] Form fields have associated labels
- [ ] Error messages announced properly
- [ ] Modal dialogs announced properly

### 11.3 Heading Hierarchy
- [ ] Proper semantic heading structure (h1 → h2 → h3)
- [ ] No skipped heading levels
- [ ] Hierarchy maintained across all viewports

### 11.4 Color Contrast
- [ ] Normal text meets 4.5:1 contrast ratio
- [ ] Large text meets 3:1 contrast ratio
- [ ] Interactive elements have sufficient contrast
- [ ] Contrast maintained across all viewports

---

## 12. Specific Page Testing

### 12.1 Dashboard Pages
- [ ] Dashboard home page
- [ ] Debts & Loans page
- [ ] Deposits & Investments page
- [ ] Insurance page
- [ ] Digital Accounts page
- [ ] Health Records page
- [ ] Documents page
- [ ] Nominees page
- [ ] Trustees page
- [ ] Profile page
- [ ] Settings pages

### 12.2 Landing Pages
- [ ] Home page
- [ ] Features page
- [ ] Pricing page
- [ ] About Us page
- [ ] Contact Us page
- [ ] FAQ page

### 12.3 Authentication Pages
- [ ] Login page
- [ ] Signup page
- [ ] Forgot Password page
- [ ] Reset Password page

### 12.4 Operations/Admin Pages
- [ ] Operations dashboard
- [ ] User management
- [ ] Reports
- [ ] Campaigns
- [ ] Affiliate management

---

## 13. Edge Cases & Error Scenarios

### 13.1 Content Edge Cases
- [ ] Very long text doesn't break layout
- [ ] Empty states display properly
- [ ] Large data sets (100+ table rows)
- [ ] Many form fields (20+ fields)
- [ ] Long dropdown lists

### 13.2 Network Conditions
- [ ] Slow 3G connection
- [ ] Offline mode (if applicable)
- [ ] Image load failures
- [ ] API timeout scenarios

### 13.3 Browser Edge Cases
- [ ] Browser zoom at 200%
- [ ] Browser zoom at 50%
- [ ] Private/Incognito mode
- [ ] Disabled JavaScript (graceful degradation)

---

## 14. Cross-Browser Testing

### 14.1 Mobile Browsers
- [ ] iOS Safari (latest)
- [ ] iOS Safari (previous version)
- [ ] Android Chrome (latest)
- [ ] Android Chrome (previous version)
- [ ] Samsung Internet

### 14.2 Desktop Browsers
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

---

## Testing Notes

### Issues Found
Document any issues discovered during testing:

1. **Issue:** [Description]
   - **Device/Browser:** [Details]
   - **Viewport:** [Size]
   - **Severity:** [Critical/High/Medium/Low]
   - **Steps to Reproduce:** [Steps]

2. **Issue:** [Description]
   - **Device/Browser:** [Details]
   - **Viewport:** [Size]
   - **Severity:** [Critical/High/Medium/Low]
   - **Steps to Reproduce:** [Steps]

### Test Summary
- **Total Tests:** [Number]
- **Passed:** [Number]
- **Failed:** [Number]
- **Blocked:** [Number]
- **Overall Status:** [Pass/Fail/Needs Review]

### Recommendations
List any recommendations for improvements or follow-up work:

1. [Recommendation]
2. [Recommendation]
3. [Recommendation]

---

## Sign-off

**Tester Name:** ___________________________
**Date:** ___________________________
**Signature:** ___________________________

**Approved By:** ___________________________
**Date:** ___________________________
**Signature:** ___________________________
