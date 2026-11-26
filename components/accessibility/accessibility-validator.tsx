"use client";

import { useEffect, useState } from "react";
import { validateHeadingHierarchy } from "@/lib/accessibility/heading-hierarchy";
import { validateAllTextContrast } from "@/lib/accessibility/color-contrast";

/**
 * Accessibility Validator Component
 * Validates heading hierarchy and color contrast in development mode
 * Implements Requirements 16.2, 16.5
 */
export function AccessibilityValidator() {
  const [validationResults, setValidationResults] = useState<{
    headings: {
      isValid: boolean;
      errors: string[];
    };
    contrast: {
      total: number;
      passed: number;
      failed: number;
    };
  } | null>(null);

  useEffect(() => {
    // Only run in development mode
    if (process.env.NODE_ENV !== "development") return;

    // Run validation after DOM is ready
    const timer = setTimeout(() => {
      const headingResults = validateHeadingHierarchy();
      const contrastResults = validateAllTextContrast();

      setValidationResults({
        headings: {
          isValid: headingResults.isValid,
          errors: headingResults.errors,
        },
        contrast: {
          total: contrastResults.total,
          passed: contrastResults.passed,
          failed: contrastResults.failed,
        },
      });

      // Log to console
      if (!headingResults.isValid) {
        console.group("⚠️ Heading Hierarchy Issues");
        headingResults.errors.forEach((error) => console.warn(error));
        console.groupEnd();
      }

      if (contrastResults.failed > 0) {
        console.group("⚠️ Color Contrast Issues");
        console.warn(
          `${contrastResults.failed} of ${contrastResults.total} elements fail WCAG AA standards`
        );
        contrastResults.violations.slice(0, 5).forEach((violation) => {
          console.warn(
            `"${violation.text}": ${violation.ratio}:1 (required: ${violation.required}:1)`
          );
        });
        if (contrastResults.violations.length > 5) {
          console.warn(
            `... and ${contrastResults.violations.length - 5} more violations`
          );
        }
        console.groupEnd();
      }

      // Log success
      if (headingResults.isValid && contrastResults.failed === 0) {
        console.log("✅ All accessibility checks passed!");
      }
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  // Don't render anything in production
  if (process.env.NODE_ENV !== "development") return null;

  // Don't render until validation is complete
  if (!validationResults) return null;

  // Only show if there are issues
  const hasIssues =
    !validationResults.headings.isValid || validationResults.contrast.failed > 0;

  if (!hasIssues) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[9999] max-w-md bg-yellow-50 border-2 border-yellow-400 rounded-lg shadow-lg p-4"
      role="alert"
      aria-live="polite"
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <svg
            className="w-6 h-6 text-yellow-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-yellow-800 mb-2">
            Accessibility Issues Detected
          </h3>

          {!validationResults.headings.isValid && (
            <div className="mb-3">
              <p className="text-xs font-medium text-yellow-700 mb-1">
                Heading Hierarchy:
              </p>
              <ul className="text-xs text-yellow-600 space-y-1">
                {validationResults.headings.errors.slice(0, 2).map((error, i) => (
                  <li key={i}>• {error}</li>
                ))}
                {validationResults.headings.errors.length > 2 && (
                  <li>
                    • ... and {validationResults.headings.errors.length - 2} more
                  </li>
                )}
              </ul>
            </div>
          )}

          {validationResults.contrast.failed > 0 && (
            <div>
              <p className="text-xs font-medium text-yellow-700 mb-1">
                Color Contrast:
              </p>
              <p className="text-xs text-yellow-600">
                {validationResults.contrast.failed} of{" "}
                {validationResults.contrast.total} elements fail WCAG AA
              </p>
            </div>
          )}

          <p className="text-xs text-yellow-600 mt-2">
            Check console for details
          </p>
        </div>
        <button
          onClick={() => setValidationResults(null)}
          className="flex-shrink-0 text-yellow-600 hover:text-yellow-800"
          aria-label="Dismiss accessibility warnings"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
