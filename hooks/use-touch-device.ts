"use client";

import { useEffect, useState } from "react";

/**
 * Custom hook to detect if the device supports touch input
 * @returns boolean indicating if the device has touch capability
 */
export function useTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // Check if window is available (client-side)
    if (typeof window === "undefined") {
      return;
    }

    // Detect touch capability using multiple methods
    const detectTouch = (): boolean => {
      // Check for touch events support
      if ("ontouchstart" in window) {
        return true;
      }

      // Check for pointer events with touch capability
      if (window.navigator.maxTouchPoints > 0) {
        return true;
      }

      // Check using matchMedia for coarse pointer (typically touch)
      if (window.matchMedia("(pointer: coarse)").matches) {
        return true;
      }

      return false;
    };

    setIsTouch(detectTouch());

    // Listen for changes in pointer type (e.g., connecting/disconnecting touch devices)
    const touchMediaQuery = window.matchMedia("(pointer: coarse)");
    const handleChange = (event: MediaQueryListEvent) => {
      setIsTouch(event.matches || detectTouch());
    };

    touchMediaQuery.addEventListener("change", handleChange);

    // Cleanup
    return () => {
      touchMediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  // Return false during SSR
  return mounted ? isTouch : false;
}
