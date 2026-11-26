/**
 * Heading Hierarchy Validation Utilities
 * Implements Requirement 16.2: Maintain proper heading hierarchy on all viewport sizes
 */

export interface HeadingInfo {
  level: number;
  text: string;
  element: HTMLHeadingElement;
}

/**
 * Validates that heading hierarchy is correct (no skipped levels)
 * @param container - The container element to check (defaults to document.body)
 * @returns Object with isValid flag and any errors found
 */
export function validateHeadingHierarchy(container: HTMLElement = document.body): {
  isValid: boolean;
  errors: string[];
  headings: HeadingInfo[];
} {
  const headings: HeadingInfo[] = [];
  const errors: string[] = [];

  // Get all heading elements
  const headingElements = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
  
  headingElements.forEach((element) => {
    const level = parseInt(element.tagName[1]);
    const text = element.textContent?.trim() || '';
    
    headings.push({
      level,
      text,
      element: element as HTMLHeadingElement,
    });
  });

  // Check for proper hierarchy
  if (headings.length === 0) {
    errors.push('No headings found in the document');
    return { isValid: false, errors, headings };
  }

  // First heading should be h1
  if (headings[0].level !== 1) {
    errors.push(`First heading should be h1, but found h${headings[0].level}: "${headings[0].text}"`);
  }

  // Check for skipped levels
  for (let i = 1; i < headings.length; i++) {
    const prevLevel = headings[i - 1].level;
    const currentLevel = headings[i].level;
    
    // Can go down any number of levels, but can only go up by 1
    if (currentLevel > prevLevel + 1) {
      errors.push(
        `Heading level skipped: h${prevLevel} ("${headings[i - 1].text}") followed by h${currentLevel} ("${headings[i].text}")`
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    headings,
  };
}

/**
 * Logs heading hierarchy to console for debugging
 * @param container - The container element to check
 */
export function logHeadingHierarchy(container: HTMLElement = document.body): void {
  const { isValid, errors, headings } = validateHeadingHierarchy(container);
  
  console.group('Heading Hierarchy');
  console.log('Valid:', isValid);
  
  if (errors.length > 0) {
    console.group('Errors');
    errors.forEach(error => console.error(error));
    console.groupEnd();
  }
  
  console.group('Headings');
  headings.forEach(({ level, text }) => {
    const indent = '  '.repeat(level - 1);
    console.log(`${indent}h${level}: ${text}`);
  });
  console.groupEnd();
  
  console.groupEnd();
}

/**
 * React hook to validate heading hierarchy on mount and when dependencies change
 * @param enabled - Whether to run validation (default: true in development)
 * @param container - The container element to check
 */
export function useHeadingHierarchyValidation(
  enabled: boolean = process.env.NODE_ENV === 'development',
  container?: HTMLElement
): void {
  if (typeof window === 'undefined') return;

  if (enabled) {
    // Run validation after component mounts and DOM is ready
    setTimeout(() => {
      const result = validateHeadingHierarchy(container);
      
      if (!result.isValid) {
        console.warn('Heading hierarchy validation failed:');
        result.errors.forEach(error => console.warn(`  - ${error}`));
        
        // In development, also log the full hierarchy
        if (process.env.NODE_ENV === 'development') {
          logHeadingHierarchy(container);
        }
      }
    }, 100);
  }
}

/**
 * Gets the appropriate heading level based on the current context
 * Useful for dynamic components that need to maintain hierarchy
 * @param parentLevel - The level of the parent heading
 * @returns The next appropriate heading level
 */
export function getNextHeadingLevel(parentLevel: number): number {
  return Math.min(parentLevel + 1, 6);
}

/**
 * Component prop type for dynamic heading levels
 */
export type HeadingLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

/**
 * Converts a number to a heading level string
 */
export function toHeadingLevel(level: number): HeadingLevel {
  const clampedLevel = Math.max(1, Math.min(6, level));
  return `h${clampedLevel}` as HeadingLevel;
}
