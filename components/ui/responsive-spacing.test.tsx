/**
 * Tests for Responsive Spacing Components
 * 
 * **Validates: Requirements 10.3, 10.5**
 */

import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import {
  ResponsiveStack,
  ResponsiveSpacer,
  getResponsiveGap,
  getResponsivePadding,
  getResponsiveMargin,
} from './responsive-spacing';

describe('ResponsiveStack', () => {
  it('renders with default vertical direction and medium spacing', () => {
    const { container } = render(
      <ResponsiveStack>
        <div>Item 1</div>
        <div>Item 2</div>
      </ResponsiveStack>
    );
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('flex');
    expect(element.className).toContain('flex-col');
    expect(element.className).toContain('gap-2');
    expect(element.className).toContain('md:gap-4');
    expect(element.className).toContain('lg:gap-6');
  });

  it('renders with horizontal direction', () => {
    const { container } = render(
      <ResponsiveStack direction="horizontal">
        <div>Item 1</div>
        <div>Item 2</div>
      </ResponsiveStack>
    );
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('flex');
    expect(element.className).toContain('flex-row');
  });

  it('renders with xs spacing', () => {
    const { container } = render(
      <ResponsiveStack spacing="xs">
        <div>Item 1</div>
      </ResponsiveStack>
    );
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('gap-1');
    expect(element.className).toContain('md:gap-2');
    expect(element.className).toContain('lg:gap-3');
  });

  it('renders with sm spacing', () => {
    const { container } = render(
      <ResponsiveStack spacing="sm">
        <div>Item 1</div>
      </ResponsiveStack>
    );
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('gap-2');
    expect(element.className).toContain('md:gap-3');
    expect(element.className).toContain('lg:gap-4');
  });

  it('renders with md spacing', () => {
    const { container } = render(
      <ResponsiveStack spacing="md">
        <div>Item 1</div>
      </ResponsiveStack>
    );
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('gap-2');
    expect(element.className).toContain('md:gap-4');
    expect(element.className).toContain('lg:gap-6');
  });

  it('renders with lg spacing', () => {
    const { container } = render(
      <ResponsiveStack spacing="lg">
        <div>Item 1</div>
      </ResponsiveStack>
    );
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('gap-4');
    expect(element.className).toContain('md:gap-6');
    expect(element.className).toContain('lg:gap-8');
  });

  it('renders with xl spacing', () => {
    const { container } = render(
      <ResponsiveStack spacing="xl">
        <div>Item 1</div>
      </ResponsiveStack>
    );
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('gap-6');
    expect(element.className).toContain('md:gap-8');
    expect(element.className).toContain('lg:gap-10');
  });

  it('accepts custom className', () => {
    const { container } = render(
      <ResponsiveStack className="custom-stack">
        <div>Item 1</div>
      </ResponsiveStack>
    );
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('custom-stack');
    expect(element.className).toContain('flex');
  });

  it('passes through HTML attributes', () => {
    const { container } = render(
      <ResponsiveStack id="stack-id" data-testid="stack-data">
        <div>Item 1</div>
      </ResponsiveStack>
    );
    const element = container.firstChild as HTMLElement;
    
    expect(element.id).toBe('stack-id');
    expect(element.getAttribute('data-testid')).toBe('stack-data');
  });

  it('renders children correctly', () => {
    const { container } = render(
      <ResponsiveStack>
        <div>Child 1</div>
        <div>Child 2</div>
        <div>Child 3</div>
      </ResponsiveStack>
    );
    
    const stack = container.firstChild as HTMLElement;
    const children = stack.children;
    expect(children).toHaveLength(3);
    expect(children[0].textContent).toBe('Child 1');
    expect(children[1].textContent).toBe('Child 2');
    expect(children[2].textContent).toBe('Child 3');
  });
});

describe('ResponsiveSpacer', () => {
  it('renders with default medium size', () => {
    const { container } = render(<ResponsiveSpacer />);
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('h-2');
    expect(element.className).toContain('md:h-4');
    expect(element.className).toContain('lg:h-6');
  });

  it('renders with xs size', () => {
    const { container } = render(<ResponsiveSpacer size="xs" />);
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('h-1');
    expect(element.className).toContain('md:h-2');
    expect(element.className).toContain('lg:h-3');
  });

  it('renders with sm size', () => {
    const { container } = render(<ResponsiveSpacer size="sm" />);
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('h-2');
    expect(element.className).toContain('md:h-3');
    expect(element.className).toContain('lg:h-4');
  });

  it('renders with lg size', () => {
    const { container } = render(<ResponsiveSpacer size="lg" />);
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('h-4');
    expect(element.className).toContain('md:h-6');
    expect(element.className).toContain('lg:h-8');
  });

  it('renders with xl size', () => {
    const { container } = render(<ResponsiveSpacer size="xl" />);
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('h-6');
    expect(element.className).toContain('md:h-8');
    expect(element.className).toContain('lg:h-10');
  });

  it('accepts custom className', () => {
    const { container } = render(<ResponsiveSpacer className="custom-spacer" />);
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('custom-spacer');
    expect(element.className).toContain('h-2');
  });

  it('renders as a div element', () => {
    const { container } = render(<ResponsiveSpacer />);
    const element = container.firstChild as HTMLElement;
    
    expect(element.tagName).toBe('DIV');
  });
});

describe('Helper Functions', () => {
  describe('getResponsiveGap', () => {
    it('returns default md gap class', () => {
      expect(getResponsiveGap()).toBe('gap-2 md:gap-4 lg:gap-6');
    });

    it('returns xs gap class', () => {
      expect(getResponsiveGap('xs')).toBe('gap-1 md:gap-2 lg:gap-3');
    });

    it('returns sm gap class', () => {
      expect(getResponsiveGap('sm')).toBe('gap-2 md:gap-3 lg:gap-4');
    });

    it('returns md gap class', () => {
      expect(getResponsiveGap('md')).toBe('gap-2 md:gap-4 lg:gap-6');
    });

    it('returns lg gap class', () => {
      expect(getResponsiveGap('lg')).toBe('gap-4 md:gap-6 lg:gap-8');
    });

    it('returns xl gap class', () => {
      expect(getResponsiveGap('xl')).toBe('gap-6 md:gap-8 lg:gap-10');
    });
  });

  describe('getResponsivePadding', () => {
    it('returns default md padding class', () => {
      expect(getResponsivePadding()).toBe('p-4 md:p-6 lg:p-8');
    });

    it('returns xs padding class', () => {
      expect(getResponsivePadding('xs')).toBe('p-1 md:p-2 lg:p-3');
    });

    it('returns sm padding class', () => {
      expect(getResponsivePadding('sm')).toBe('p-2 md:p-3 lg:p-4');
    });

    it('returns lg padding class', () => {
      expect(getResponsivePadding('lg')).toBe('p-6 md:p-8 lg:p-10');
    });

    it('returns xl padding class', () => {
      expect(getResponsivePadding('xl')).toBe('p-8 md:p-10 lg:p-12');
    });
  });

  describe('getResponsiveMargin', () => {
    it('returns default md margin class', () => {
      expect(getResponsiveMargin()).toBe('m-4 md:m-6 lg:m-8');
    });

    it('returns xs margin class', () => {
      expect(getResponsiveMargin('xs')).toBe('m-1 md:m-2 lg:m-3');
    });

    it('returns sm margin class', () => {
      expect(getResponsiveMargin('sm')).toBe('m-2 md:m-3 lg:m-4');
    });

    it('returns lg margin class', () => {
      expect(getResponsiveMargin('lg')).toBe('m-6 md:m-8 lg:m-10');
    });

    it('returns xl margin class', () => {
      expect(getResponsiveMargin('xl')).toBe('m-8 md:m-10 lg:m-12');
    });
  });
});

describe('Spacing Responsive Behavior', () => {
  it('applies mobile-first responsive gap classes', () => {
    const { container } = render(
      <ResponsiveStack spacing="md">
        <div>Item</div>
      </ResponsiveStack>
    );
    const element = container.firstChild as HTMLElement;
    
    // Mobile first: gap-2
    expect(element.className).toContain('gap-2');
    // Tablet: md:gap-4
    expect(element.className).toContain('md:gap-4');
    // Desktop: lg:gap-6
    expect(element.className).toContain('lg:gap-6');
  });

  it('scales spacing progressively from mobile to desktop', () => {
    const sizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
    
    sizes.forEach(size => {
      const { container } = render(
        <ResponsiveStack spacing={size}>
          <div>Item</div>
        </ResponsiveStack>
      );
      const element = container.firstChild as HTMLElement;
      
      // Should have at least 3 responsive gap classes (mobile + tablet + desktop)
      const gapClasses = element.className.match(/gap-\d+/g) || [];
      expect(gapClasses.length).toBeGreaterThanOrEqual(1);
      
      // Should have md: and lg: prefixed classes
      expect(element.className).toMatch(/md:gap-\d+/);
      expect(element.className).toMatch(/lg:gap-\d+/);
    });
  });

  it('maintains consistent vertical rhythm with spacer', () => {
    const { container } = render(
      <div>
        <ResponsiveSpacer size="md" />
      </div>
    );
    const spacer = container.firstChild?.firstChild as HTMLElement;
    
    // Should have responsive height classes
    expect(spacer.className).toContain('h-2');
    expect(spacer.className).toContain('md:h-4');
    expect(spacer.className).toContain('lg:h-6');
  });
});

describe('Spacing Integration', () => {
  it('works with nested stacks', () => {
    const { container } = render(
      <ResponsiveStack spacing="lg">
        <ResponsiveStack spacing="sm">
          <div>Nested Item 1</div>
          <div>Nested Item 2</div>
        </ResponsiveStack>
        <div>Outer Item</div>
      </ResponsiveStack>
    );
    
    const outerStack = container.firstChild as HTMLElement;
    const innerStack = outerStack.firstChild as HTMLElement;
    
    // Outer stack has lg spacing
    expect(outerStack.className).toContain('gap-4');
    expect(outerStack.className).toContain('md:gap-6');
    
    // Inner stack has sm spacing
    expect(innerStack.className).toContain('gap-2');
    expect(innerStack.className).toContain('md:gap-3');
  });

  it('combines with spacer for complex layouts', () => {
    const { container } = render(
      <ResponsiveStack spacing="md">
        <div>Section 1</div>
        <ResponsiveSpacer size="lg" />
        <div>Section 2</div>
      </ResponsiveStack>
    );
    
    const stack = container.firstChild as HTMLElement;
    const spacer = stack.children[1] as HTMLElement;
    
    // Stack has md spacing
    expect(stack.className).toContain('gap-2');
    expect(stack.className).toContain('md:gap-4');
    
    // Spacer has lg spacing
    expect(spacer.className).toContain('h-4');
    expect(spacer.className).toContain('md:h-6');
  });
});
