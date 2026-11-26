"use client";

import { useEffect, useState } from "react";

type Orientation = "portrait" | "landscape";

/**
 * Custom hook to detect device orientation
 * @returns "portrait" or "landscape" based on current device orientation
 */
export function useOrientation(): Orientation {
  const [orientation, setOrientation] = useState<Orientation>("portrait");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // Check if window is available (client-side)
    if (typeof window === "undefined") {
      return;
    }

    // Function to determine orientation
    const getOrientation = (): Orientation => {
      // Use screen.orientation API if available
      if (window.screen?.orientation?.type) {
        return window.screen.orientation.type.includes("portrait")
          ? "portrait"
          : "landscape";
      }
      
      // Fallback to window dimensions
      return window.innerHeight > window.innerWidth ? "portrait" : "landscape";
    };

    // Set initial orientation
    setOrientation(getOrientation());

    // Handler for orientation change
    const handleOrientationChange = () => {
      setOrientation(getOrientation());
    };

    // Listen for orientation change events
    window.addEventListener("orientationchange", handleOrientationChange);
    
    // Also listen for resize as a fallback
    window.addEventListener("resize", handleOrientationChange);

    // Cleanup
    return () => {
      window.removeEventListener("orientationchange", handleOrientationChange);
      window.removeEventListener("resize", handleOrientationChange);
    };
  }, []);

  // Return portrait as default during SSR
  return mounted ? orientation : "portrait";
}
