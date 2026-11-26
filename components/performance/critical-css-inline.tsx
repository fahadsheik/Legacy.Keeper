/**
 * CriticalCSSInline Component
 * 
 * Inlines critical CSS in the document head for faster initial render.
 * This component should be placed in the root layout to ensure critical
 * styles are loaded before any content is rendered.
 * 
 * Benefits:
 * - Eliminates render-blocking CSS for above-the-fold content
 * - Reduces First Contentful Paint (FCP) time
 * - Improves Largest Contentful Paint (LCP) time
 * - Prevents flash of unstyled content (FOUC)
 */

import { getCriticalCSS } from '@/lib/performance/critical-css'

export function CriticalCSSInline() {
  const criticalCSS = getCriticalCSS()

  return (
    <style
      dangerouslySetInnerHTML={{ __html: criticalCSS }}
      data-critical-css="true"
    />
  )
}
