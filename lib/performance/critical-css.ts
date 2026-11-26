/**
 * Critical CSS utilities for performance optimization
 * 
 * This module provides utilities to:
 * - Inline critical CSS for faster initial render
 * - Reserve space for async content to prevent CLS (Cumulative Layout Shift)
 * - Optimize above-the-fold content loading
 */

/**
 * Critical CSS that should be inlined in the document head
 * This includes styles for above-the-fold content and layout structure
 */
export const criticalCSS = `
  /* Layout structure - prevents layout shift */
  .dashboard-layout {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  /* Top bar - fixed positioning to prevent shift */
  .top-bar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 64px;
    z-index: 50;
    background-color: white;
    border-bottom: 1px solid hsl(214.3 31.8% 91.4%);
  }

  /* Sidebar - reserve space to prevent shift */
  .sidebar {
    position: fixed;
    top: 64px;
    left: 0;
    bottom: 0;
    width: 256px;
    z-index: 40;
    background-color: white;
    border-right: 1px solid hsl(214.3 31.8% 91.4%);
  }

  /* Main content area - account for fixed elements */
  .main-content {
    padding-top: 64px;
    min-height: calc(100vh - 64px);
  }

  @media (min-width: 1024px) {
    .main-content {
      margin-left: 256px;
    }
  }

  /* Summary cards - reserve space to prevent shift */
  .summary-card {
    min-height: 128px;
    background-color: white;
    border: 1px solid hsl(214.3 31.8% 91.4%);
    border-radius: 0.5rem;
  }

  /* Chart container - reserve space to prevent shift */
  .financial-chart {
    min-height: 384px;
    background-color: white;
    border: 1px solid hsl(214.3 31.8% 91.4%);
    border-radius: 0.5rem;
  }

  /* Table container - reserve space to prevent shift */
  .recent-transactions {
    min-height: 320px;
  }

  /* Loading skeleton animation */
  @keyframes pulse {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.5;
    }
  }

  .animate-pulse {
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  /* Prevent flash of unstyled content */
  .hydrating {
    visibility: hidden;
  }

  .hydrated {
    visibility: visible;
  }
`

/**
 * Get critical CSS as a string for inline injection
 */
export function getCriticalCSS(): string {
  return criticalCSS.trim()
}

/**
 * Space reservation utilities to prevent CLS
 */
export const spaceReservation = {
  /**
   * Reserve space for summary cards grid
   */
  summaryCards: {
    minHeight: '128px',
    aspectRatio: 'auto',
  },

  /**
   * Reserve space for financial chart
   */
  chart: {
    minHeight: '384px',
    aspectRatio: '16/9',
  },

  /**
   * Reserve space for data table
   */
  table: {
    minHeight: '320px',
  },

  /**
   * Reserve space for card grid
   */
  cardGrid: {
    minHeight: '256px',
  },

  /**
   * Reserve space for hero section
   */
  hero: {
    minHeight: '400px',
  },

  /**
   * Reserve space for image with aspect ratio
   */
  image: (aspectRatio: string = '16/9') => ({
    aspectRatio,
    backgroundColor: 'hsl(210 40% 96.1%)',
  }),
}

/**
 * Preload critical resources
 */
export const preloadResources = [
  // Preload critical fonts
  {
    rel: 'preload',
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous',
  },
  // Preconnect to external domains
  {
    rel: 'preconnect',
    href: 'https://fonts.googleapis.com',
  },
  {
    rel: 'dns-prefetch',
    href: 'https://fonts.googleapis.com',
  },
]

/**
 * Performance hints for the browser
 */
export const performanceHints = {
  // Hint to the browser that this resource is high priority
  fetchPriority: 'high' as const,
  
  // Hint to the browser to preload this resource
  loading: 'eager' as const,
  
  // Hint to the browser to lazy load this resource
  lazyLoading: 'lazy' as const,
}
