"use client";

import { useEffect } from "react";

/**
 * Custom hook to prevent body scroll when overlays (modals, sidebars) are open
 * Handles iOS-specific scroll issues and preserves scroll position
 * 
 * @param isLocked - Boolean indicating whether scroll should be locked
 */
export function useBodyScrollLock(isLocked: boolean): void {
  useEffect(() => {
    if (!isLocked) return;

    // Save current scroll position
    const scrollY = window.scrollY;
    const body = document.body;
    const html = document.documentElement;

    // Store original styles
    const originalBodyStyle = {
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
    };

    const originalHtmlStyle = {
      overflow: html.style.overflow,
    };

    // Apply scroll lock styles
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    body.style.overflow = "hidden";
    
    // Also lock html element for better iOS support
    html.style.overflow = "hidden";

    // Cleanup function to restore scroll
    return () => {
      // Restore original styles
      body.style.position = originalBodyStyle.position;
      body.style.top = originalBodyStyle.top;
      body.style.width = originalBodyStyle.width;
      body.style.overflow = originalBodyStyle.overflow;
      html.style.overflow = originalHtmlStyle.overflow;

      // Restore scroll position
      window.scrollTo(0, scrollY);
    };
  }, [isLocked]);
}
