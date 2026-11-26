/**
 * Tests for Responsive Typography Components
 * 
 * **Validates: Requirements 10.1, 10.2, 10.4, 10.5**
 */

import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ResponsiveText, ResponsiveHeading } from './responsive-typography';

describe('ResponsiveText', () => {
  it('renders with default base size', () => {
    const { container } = render(<ResponsiveText>Test content</ResponsiveText>);
    const element = container.firstChild as HTMLElement;
    
    expect(element.tagName).toBe('P');
    expect(element.textContent).toBe('Test content');
    expect(element.className).toContain('text-sm');
    expect(element.className).toContain('md:text-base');
    expect(element.className).toContain('leading-relaxed');
  });

  it('renders with xs size', () => {
    const { container } = render(<ResponsiveText size="xs">Test content</ResponsiveText>);
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('text-xs');
    expect(element.className).toContain('sm:text-sm');
  });

  it('renders with sm size', () => {
    const { container } = render(<ResponsiveText size="sm">Test content</ResponsiveText>);
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('text-sm');
    expect(element.className).toContain('md:text-base');
  });

  it('renders with lg size', () => {
    const { container } = render(<ResponsiveText size="lg">Test content</ResponsiveText>);
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('text-base');
    expect(element.className).toContain('md:text-lg');
  });

  it('renders as different HTML elements', () => {
    const { container: containerP } = render(<ResponsiveText as="p">Paragraph</ResponsiveText>);
    expect((containerP.firstChild as HTMLElement).tagName).toBe('P');

    const { container: containerSpan } = render(<ResponsiveText as="span">Span</ResponsiveText>);
    expect((containerSpan.firstChild as HTMLElement).tagName).toBe('SPAN');

    const { container: containerDiv } = render(<ResponsiveText as="div">Div</ResponsiveText>);
    expect((containerDiv.firstChild as HTMLElement).tagName).toBe('DIV');

    const { container: containerLabel } = render(<ResponsiveText as="label">Label</ResponsiveText>);
    expect((containerLabel.firstChild as HTMLElement).tagName).toBe('LABEL');
  });

  it('accepts custom className', () => {
    const { container } = render(
      <ResponsiveText className="custom-class">Test</ResponsiveText>
    );
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('custom-class');
    expect(element.className).toContain('text-sm');
  });

  it('passes through HTML attributes', () => {
    const { container } = render(
      <ResponsiveText id="test-id" data-testid="test-data">Test</ResponsiveText>
    );
    const element = container.firstChild as HTMLElement;
    
    expect(element.id).toBe('test-id');
    expect(element.getAttribute('data-testid')).toBe('test-data');
  });
});

describe('ResponsiveHeading', () => {
  it('renders h1 with correct classes', () => {
    const { container } = render(<ResponsiveHeading level={1}>Heading 1</ResponsiveHeading>);
    const element = container.firstChild as HTMLElement;
    
    expect(element.tagName).toBe('H1');
    expect(element.textContent).toBe('Heading 1');
    expect(element.className).toContain('text-2xl');
    expect(element.className).toContain('md:text-4xl');
    expect(element.className).toContain('lg:text-5xl');
    expect(element.className).toContain('font-bold');
    expect(element.className).toContain('leading-tight');
  });

  it('renders h2 with correct classes', () => {
    const { container } = render(<ResponsiveHeading level={2}>Heading 2</ResponsiveHeading>);
    const element = container.firstChild as HTMLElement;
    
    expect(element.tagName).toBe('H2');
    expect(element.className).toContain('text-xl');
    expect(element.className).toContain('md:text-3xl');
    expect(element.className).toContain('lg:text-4xl');
    expect(element.className).toContain('font-bold');
  });

  it('renders h3 with correct classes', () => {
    const { container } = render(<ResponsiveHeading level={3}>Heading 3</ResponsiveHeading>);
    const element = container.firstChild as HTMLElement;
    
    expect(element.tagName).toBe('H3');
    expect(element.className).toContain('text-lg');
    expect(element.className).toContain('md:text-2xl');
    expect(element.className).toContain('lg:text-3xl');
    expect(element.className).toContain('font-semibold');
  });

  it('renders h4 with correct classes', () => {
    const { container } = render(<ResponsiveHeading level={4}>Heading 4</ResponsiveHeading>);
    const element = container.firstChild as HTMLElement;
    
    expect(element.tagName).toBe('H4');
    expect(element.className).toContain('text-base');
    expect(element.className).toContain('md:text-xl');
    expect(element.className).toContain('lg:text-2xl');
    expect(element.className).toContain('font-semibold');
  });

  it('renders h5 with correct classes', () => {
    const { container } = render(<ResponsiveHeading level={5}>Heading 5</ResponsiveHeading>);
    const element = container.firstChild as HTMLElement;
    
    expect(element.tagName).toBe('H5');
    expect(element.className).toContain('text-sm');
    expect(element.className).toContain('md:text-lg');
    expect(element.className).toContain('lg:text-xl');
    expect(element.className).toContain('font-medium');
  });

  it('renders h6 with correct classes', () => {
    const { container } = render(<ResponsiveHeading level={6}>Heading 6</ResponsiveHeading>);
    const element = container.firstChild as HTMLElement;
    
    expect(element.tagName).toBe('H6');
    expect(element.className).toContain('text-sm');
    expect(element.className).toContain('md:text-base');
    expect(element.className).toContain('lg:text-lg');
    expect(element.className).toContain('font-medium');
  });

  it('accepts custom className', () => {
    const { container } = render(
      <ResponsiveHeading level={1} className="custom-heading">Test</ResponsiveHeading>
    );
    const element = container.firstChild as HTMLElement;
    
    expect(element.className).toContain('custom-heading');
    expect(element.className).toContain('text-2xl');
  });

  it('passes through HTML attributes', () => {
    const { container } = render(
      <ResponsiveHeading level={1} id="heading-id" data-testid="heading-data">
        Test
      </ResponsiveHeading>
    );
    const element = container.firstChild as HTMLElement;
    
    expect(element.id).toBe('heading-id');
    expect(element.getAttribute('data-testid')).toBe('heading-data');
  });
});

describe('Typography Accessibility', () => {
  it('maintains proper heading hierarchy', () => {
    const { container } = render(
      <div>
        <ResponsiveHeading level={1}>Main Title</ResponsiveHeading>
        <ResponsiveHeading level={2}>Section</ResponsiveHeading>
        <ResponsiveHeading level={3}>Subsection</ResponsiveHeading>
      </div>
    );

    const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
    expect(headings).toHaveLength(3);
    expect(headings[0].tagName).toBe('H1');
    expect(headings[1].tagName).toBe('H2');
    expect(headings[2].tagName).toBe('H3');
  });

  it('includes proper line heights for readability', () => {
    const { container: textContainer } = render(<ResponsiveText>Text</ResponsiveText>);
    const textElement = textContainer.firstChild as HTMLElement;
    expect(textElement.className).toContain('leading-relaxed');

    const { container: h1Container } = render(<ResponsiveHeading level={1}>H1</ResponsiveHeading>);
    const h1Element = h1Container.firstChild as HTMLElement;
    expect(h1Element.className).toContain('leading-tight');

    const { container: h3Container } = render(<ResponsiveHeading level={3}>H3</ResponsiveHeading>);
    const h3Element = h3Container.firstChild as HTMLElement;
    expect(h3Element.className).toContain('leading-snug');
  });
});

describe('Typography Responsive Behavior', () => {
  it('applies mobile-first responsive classes for text', () => {
    const { container } = render(<ResponsiveText>Test</ResponsiveText>);
    const element = container.firstChild as HTMLElement;
    
    // Mobile first: text-sm
    expect(element.className).toContain('text-sm');
    // Desktop: md:text-base
    expect(element.className).toContain('md:text-base');
  });

  it('applies mobile-first responsive classes for headings', () => {
    const { container } = render(<ResponsiveHeading level={1}>Test</ResponsiveHeading>);
    const element = container.firstChild as HTMLElement;
    
    // Mobile: text-2xl
    expect(element.className).toContain('text-2xl');
    // Tablet: md:text-4xl
    expect(element.className).toContain('md:text-4xl');
    // Desktop: lg:text-5xl
    expect(element.className).toContain('lg:text-5xl');
  });

  it('scales headings progressively from mobile to desktop', () => {
    const levels = [1, 2, 3, 4, 5, 6] as const;
    
    levels.forEach(level => {
      const { container } = render(<ResponsiveHeading level={level}>Test</ResponsiveHeading>);
      const element = container.firstChild as HTMLElement;
      
      // Should have at least 2 responsive size classes (mobile + desktop)
      const sizeClasses = element.className.match(/text-\w+/g) || [];
      expect(sizeClasses.length).toBeGreaterThanOrEqual(2);
    });
  });
});
