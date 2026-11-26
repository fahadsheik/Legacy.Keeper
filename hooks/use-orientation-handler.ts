"use client";

import { useEffect, useRef } from "react";

interface OrientationHandlerOptions {
  /**
   * Whether to preserve scroll position during orientation changes
   * @default true
   */
  preserveScrollPosition?: boolean;
  
  /**
   * Whether to preserve form state during orientation changes
   * @default true
   */
  preserveFormState?: boolean;
  
  /**
   * Callback function called when orientation changes
   */
  onOrientationChange?: (orientation: "portrait" | "landscape") => void;
}

/**
 * Custom hook to handle orientation changes with state preservation
 * Preserves scroll position and form state during device orientation changes
 * 
 * @param options - Configuration options for orientation handling
 */
export function useOrientationHandler(options: OrientationHandlerOptions = {}): void {
  const {
    preserveScrollPosition = true,
    preserveFormState = true,
    onOrientationChange,
  } = options;

  const previousOrientation = useRef<"portrait" | "landscape">(
    typeof window !== "undefined" && window.innerHeight > window.innerWidth ? "portrait" : "landscape"
  );
  const scrollPositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const formStateRef = useRef<Map<string, any>>(new Map());

  useEffect(() => {
    // Check if window is available (client-side)
    if (typeof window === "undefined") {
      return;
    }

    // Save form state before orientation change
    const saveFormState = () => {
      if (!preserveFormState) return;

      const forms = document.querySelectorAll("form");
      const newFormState = new Map<string, any>();

      forms.forEach((form, formIndex) => {
        const formData: Record<string, any> = {};
        const inputs = form.querySelectorAll("input, textarea, select");

        inputs.forEach((input) => {
          const element = input as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
          const name = element.name || element.id || `unnamed-${formIndex}`;

          if (element instanceof HTMLInputElement) {
            if (element.type === "checkbox" || element.type === "radio") {
              formData[name] = element.checked;
            } else if (element.type !== "file") {
              formData[name] = element.value;
            }
          } else {
            formData[name] = element.value;
          }
        });

        if (Object.keys(formData).length > 0) {
          newFormState.set(`form-${formIndex}`, formData);
        }
      });

      formStateRef.current = newFormState;
    };

    // Restore form state after orientation change
    const restoreFormState = () => {
      if (!preserveFormState || formStateRef.current.size === 0) return;

      const forms = document.querySelectorAll("form");

      forms.forEach((form, formIndex) => {
        const savedFormData = formStateRef.current.get(`form-${formIndex}`);
        if (!savedFormData) return;

        const inputs = form.querySelectorAll("input, textarea, select");

        inputs.forEach((input) => {
          const element = input as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
          const name = element.name || element.id || `unnamed-${formIndex}`;
          const savedValue = savedFormData[name];

          if (savedValue === undefined) return;

          if (element instanceof HTMLInputElement) {
            if (element.type === "checkbox" || element.type === "radio") {
              element.checked = savedValue;
            } else if (element.type !== "file") {
              element.value = savedValue;
            }
          } else {
            element.value = savedValue;
          }
        });
      });
    };

    // Handler for orientation change
    const handleOrientationChange = () => {
      // Check if orientation actually changed
      const currentOrientation = window.innerHeight > window.innerWidth ? "portrait" : "landscape";
      if (currentOrientation === previousOrientation.current) {
        return; // No actual orientation change
      }
      
      previousOrientation.current = currentOrientation;

      // Save current scroll position only if needed
      let savedScrollPosition = { x: 0, y: 0 };
      if (preserveScrollPosition) {
        savedScrollPosition = {
          x: window.scrollX,
          y: window.scrollY,
        };
        scrollPositionRef.current = savedScrollPosition;
      }

      // Save form state
      if (preserveFormState) {
        saveFormState();
      }

      // Wait for layout to settle after orientation change
      setTimeout(() => {
        // Restore scroll position only if enabled
        if (preserveScrollPosition) {
          window.scrollTo(
            savedScrollPosition.x,
            savedScrollPosition.y
          );
        }

        // Restore form state
        if (preserveFormState) {
          restoreFormState();
        }

        // Call user-provided callback
        if (onOrientationChange) {
          onOrientationChange(currentOrientation);
        }
      }, 100);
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
  }, [preserveScrollPosition, preserveFormState, onOrientationChange]);
}
