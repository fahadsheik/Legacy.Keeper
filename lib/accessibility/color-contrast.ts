/**
 * Color Contrast Validation Utilities
 * Implements Requirement 16.5: Ensure color contrast ratios meet WCAG AA standards
 * 
 * WCAG AA Standards:
 * - Normal text (< 18pt or < 14pt bold): 4.5:1 contrast ratio
 * - Large text (≥ 18pt or ≥ 14pt bold): 3:1 contrast ratio
 * - UI components and graphical objects: 3:1 contrast ratio
 */

/**
 * Converts hex color to RGB
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

/**
 * Converts RGB to relative luminance
 * Formula from WCAG 2.1: https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
 */
function getLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const sRGB = c / 255;
    return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Calculates contrast ratio between two colors
 * Formula from WCAG 2.1: https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio
 */
export function getContrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);

  if (!rgb1 || !rgb2) {
    throw new Error('Invalid color format. Use hex format (e.g., #ffffff)');
  }

  const lum1 = getLuminance(rgb1.r, rgb1.g, rgb1.b);
  const lum2 = getLuminance(rgb2.r, rgb2.g, rgb2.b);

  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Checks if contrast ratio meets WCAG AA standards
 */
export function meetsWCAGAA(
  foreground: string,
  background: string,
  options: {
    isLargeText?: boolean;
    isUIComponent?: boolean;
  } = {}
): {
  passes: boolean;
  ratio: number;
  required: number;
  level: 'AAA' | 'AA' | 'Fail';
} {
  const ratio = getContrastRatio(foreground, background);
  const { isLargeText = false, isUIComponent = false } = options;

  // Determine required ratio based on text size
  let requiredRatio: number;
  if (isUIComponent) {
    requiredRatio = 3.0; // UI components need 3:1
  } else if (isLargeText) {
    requiredRatio = 3.0; // Large text needs 3:1
  } else {
    requiredRatio = 4.5; // Normal text needs 4.5:1
  }

  // Determine level
  let level: 'AAA' | 'AA' | 'Fail';
  if (isLargeText) {
    if (ratio >= 4.5) level = 'AAA';
    else if (ratio >= 3.0) level = 'AA';
    else level = 'Fail';
  } else {
    if (ratio >= 7.0) level = 'AAA';
    else if (ratio >= 4.5) level = 'AA';
    else level = 'Fail';
  }

  return {
    passes: ratio >= requiredRatio,
    ratio: Math.round(ratio * 100) / 100,
    required: requiredRatio,
    level,
  };
}

/**
 * Gets computed color from an element
 */
export function getComputedColor(element: HTMLElement, property: 'color' | 'backgroundColor'): string {
  if (typeof window === 'undefined') return '#000000';

  const computed = window.getComputedStyle(element);
  const color = computed[property];

  // Convert rgb/rgba to hex
  if (color.startsWith('rgb')) {
    const match = color.match(/\d+/g);
    if (match) {
      const [r, g, b] = match.map(Number);
      return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
    }
  }

  return color;
}

/**
 * Validates contrast for a text element
 */
export function validateTextContrast(element: HTMLElement): {
  passes: boolean;
  ratio: number;
  required: number;
  level: 'AAA' | 'AA' | 'Fail';
  foreground: string;
  background: string;
  isLargeText: boolean;
} {
  const foreground = getComputedColor(element, 'color');
  const background = getBackgroundColor(element);

  // Determine if text is large
  const computed = window.getComputedStyle(element);
  const fontSize = parseFloat(computed.fontSize);
  const fontWeight = computed.fontWeight;
  const isLargeText =
    fontSize >= 18 || (fontSize >= 14 && (fontWeight === 'bold' || parseInt(fontWeight) >= 700));

  const result = meetsWCAGAA(foreground, background, { isLargeText });

  return {
    ...result,
    foreground,
    background,
    isLargeText,
  };
}

/**
 * Gets the effective background color of an element
 * Walks up the DOM tree to find the first non-transparent background
 */
function getBackgroundColor(element: HTMLElement): string {
  let current: HTMLElement | null = element;

  while (current) {
    const bg = getComputedColor(current, 'backgroundColor');

    // Check if background is not transparent
    if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
      return bg;
    }

    current = current.parentElement;
  }

  // Default to white if no background found
  return '#ffffff';
}

/**
 * Validates contrast for all text elements in a container
 */
export function validateAllTextContrast(container: HTMLElement = document.body): {
  total: number;
  passed: number;
  failed: number;
  violations: Array<{
    element: HTMLElement;
    text: string;
    ratio: number;
    required: number;
    foreground: string;
    background: string;
  }>;
} {
  const textElements = container.querySelectorAll('p, span, a, button, h1, h2, h3, h4, h5, h6, li, td, th, label');
  const violations: Array<{
    element: HTMLElement;
    text: string;
    ratio: number;
    required: number;
    foreground: string;
    background: string;
  }> = [];

  let total = 0;
  let passed = 0;
  let failed = 0;

  textElements.forEach((el) => {
    const element = el as HTMLElement;
    const text = element.textContent?.trim();

    // Skip empty elements
    if (!text) return;

    total++;

    try {
      const result = validateTextContrast(element);

      if (result.passes) {
        passed++;
      } else {
        failed++;
        violations.push({
          element,
          text: text.substring(0, 50) + (text.length > 50 ? '...' : ''),
          ratio: result.ratio,
          required: result.required,
          foreground: result.foreground,
          background: result.background,
        });
      }
    } catch (error) {
      // Skip elements with invalid colors
      console.warn('Error validating contrast for element:', element, error);
    }
  });

  return {
    total,
    passed,
    failed,
    violations,
  };
}

/**
 * Logs contrast validation results to console
 */
export function logContrastValidation(container: HTMLElement = document.body): void {
  const results = validateAllTextContrast(container);

  console.group('Color Contrast Validation');
  console.log(`Total elements: ${results.total}`);
  console.log(`Passed: ${results.passed} (${Math.round((results.passed / results.total) * 100)}%)`);
  console.log(`Failed: ${results.failed} (${Math.round((results.failed / results.total) * 100)}%)`);

  if (results.violations.length > 0) {
    console.group('Violations');
    results.violations.forEach((violation, index) => {
      console.group(`${index + 1}. "${violation.text}"`);
      console.log(`Ratio: ${violation.ratio}:1 (required: ${violation.required}:1)`);
      console.log(`Foreground: ${violation.foreground}`);
      console.log(`Background: ${violation.background}`);
      console.log('Element:', violation.element);
      console.groupEnd();
    });
    console.groupEnd();
  }

  console.groupEnd();
}

/**
 * React hook to validate color contrast on mount
 */
export function useContrastValidation(
  enabled: boolean = process.env.NODE_ENV === 'development',
  container?: HTMLElement
): void {
  if (typeof window === 'undefined') return;

  if (enabled) {
    // Run validation after component mounts and DOM is ready
    setTimeout(() => {
      const results = validateAllTextContrast(container);

      if (results.failed > 0) {
        console.warn(`Color contrast validation found ${results.failed} violations:`);
        results.violations.slice(0, 5).forEach((violation) => {
          console.warn(
            `  - "${violation.text}": ${violation.ratio}:1 (required: ${violation.required}:1)`
          );
        });

        if (results.violations.length > 5) {
          console.warn(`  ... and ${results.violations.length - 5} more violations`);
        }

        // In development, log full details
        if (process.env.NODE_ENV === 'development') {
          logContrastValidation(container);
        }
      }
    }, 100);
  }
}

/**
 * Suggests accessible color alternatives
 */
export function suggestAccessibleColor(
  foreground: string,
  background: string,
  options: { isLargeText?: boolean } = {}
): {
  original: string;
  suggested: string;
  originalRatio: number;
  suggestedRatio: number;
} {
  const originalRatio = getContrastRatio(foreground, background);
  const { isLargeText = false } = options;
  const targetRatio = isLargeText ? 3.0 : 4.5;

  // If already meets requirements, return original
  if (originalRatio >= targetRatio) {
    return {
      original: foreground,
      suggested: foreground,
      originalRatio,
      suggestedRatio: originalRatio,
    };
  }

  // Simple approach: darken or lighten the foreground color
  const rgb = hexToRgb(foreground);
  if (!rgb) {
    return {
      original: foreground,
      suggested: foreground,
      originalRatio,
      suggestedRatio: originalRatio,
    };
  }

  // Try darkening
  let suggested = foreground;
  let suggestedRatio = originalRatio;

  for (let factor = 0.9; factor >= 0.1; factor -= 0.1) {
    const newR = Math.round(rgb.r * factor);
    const newG = Math.round(rgb.g * factor);
    const newB = Math.round(rgb.b * factor);
    const newColor = `#${((1 << 24) + (newR << 16) + (newG << 8) + newB).toString(16).slice(1)}`;
    const newRatio = getContrastRatio(newColor, background);

    if (newRatio >= targetRatio) {
      suggested = newColor;
      suggestedRatio = newRatio;
      break;
    }
  }

  return {
    original: foreground,
    suggested,
    originalRatio,
    suggestedRatio,
  };
}
