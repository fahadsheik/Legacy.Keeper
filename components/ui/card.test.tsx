import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from './card';

describe('Card Component - Responsive Enhancements', () => {
  describe('CardHeader', () => {
    it('applies responsive padding classes', () => {
      const { container } = render(
        <Card>
          <CardHeader>Header Content</CardHeader>
        </Card>
      );
      
      const header = container.querySelector('.p-4.sm\\:p-6');
      expect(header).toBeInTheDocument();
    });

    it('renders children correctly', () => {
      render(
        <Card>
          <CardHeader>Test Header</CardHeader>
        </Card>
      );
      
      expect(screen.getByText('Test Header')).toBeInTheDocument();
    });
  });

  describe('CardTitle', () => {
    it('applies responsive text sizing classes', () => {
      const { container } = render(
        <Card>
          <CardHeader>
            <CardTitle>Test Title</CardTitle>
          </CardHeader>
        </Card>
      );
      
      const title = screen.getByText('Test Title');
      expect(title).toHaveClass('text-lg');
      expect(title).toHaveClass('sm:text-xl');
      expect(title).toHaveClass('lg:text-2xl');
    });

    it('maintains font weight and tracking', () => {
      render(
        <Card>
          <CardHeader>
            <CardTitle>Test Title</CardTitle>
          </CardHeader>
        </Card>
      );
      
      const title = screen.getByText('Test Title');
      expect(title).toHaveClass('font-semibold');
      expect(title).toHaveClass('tracking-tight');
    });

    it('allows custom className override', () => {
      render(
        <Card>
          <CardHeader>
            <CardTitle className="custom-class">Test Title</CardTitle>
          </CardHeader>
        </Card>
      );
      
      const title = screen.getByText('Test Title');
      expect(title).toHaveClass('custom-class');
      expect(title).toHaveClass('text-lg'); // Base classes still applied
    });
  });

  describe('CardContent', () => {
    it('applies responsive padding classes', () => {
      const { container } = render(
        <Card>
          <CardContent>Content</CardContent>
        </Card>
      );
      
      const content = container.querySelector('.p-4.sm\\:p-6');
      expect(content).toBeInTheDocument();
    });

    it('maintains pt-0 for proper spacing', () => {
      render(
        <Card>
          <CardContent>Content</CardContent>
        </Card>
      );
      
      const content = screen.getByText('Content');
      expect(content).toHaveClass('pt-0');
    });
  });

  describe('CardFooter', () => {
    it('applies responsive padding classes', () => {
      const { container } = render(
        <Card>
          <CardFooter>Footer</CardFooter>
        </Card>
      );
      
      const footer = container.querySelector('.p-4.sm\\:p-6');
      expect(footer).toBeInTheDocument();
    });

    it('maintains flex layout', () => {
      render(
        <Card>
          <CardFooter>Footer</CardFooter>
        </Card>
      );
      
      const footer = screen.getByText('Footer');
      expect(footer).toHaveClass('flex');
      expect(footer).toHaveClass('items-center');
    });
  });

  describe('CardDescription', () => {
    it('renders correctly without changes', () => {
      render(
        <Card>
          <CardHeader>
            <CardDescription>Test Description</CardDescription>
          </CardHeader>
        </Card>
      );
      
      const description = screen.getByText('Test Description');
      expect(description).toHaveClass('text-sm');
      expect(description).toHaveClass('text-muted-foreground');
    });
  });

  describe('Complete Card Structure', () => {
    it('renders full card with all components', () => {
      render(
        <Card>
          <CardHeader>
            <CardTitle>Card Title</CardTitle>
            <CardDescription>Card Description</CardDescription>
          </CardHeader>
          <CardContent>
            <p>Card content goes here</p>
          </CardContent>
          <CardFooter>
            <button>Action</button>
          </CardFooter>
        </Card>
      );
      
      expect(screen.getByText('Card Title')).toBeInTheDocument();
      expect(screen.getByText('Card Description')).toBeInTheDocument();
      expect(screen.getByText('Card content goes here')).toBeInTheDocument();
      expect(screen.getByText('Action')).toBeInTheDocument();
    });
  });

  describe('Backward Compatibility', () => {
    it('allows className override for custom padding', () => {
      const { container } = render(
        <Card>
          <CardHeader className="p-8">Custom Padding</CardHeader>
        </Card>
      );
      
      const header = screen.getByText('Custom Padding');
      expect(header).toHaveClass('p-8');
    });

    it('maintains all original card styling', () => {
      const { container } = render(<Card />);
      
      const card = container.firstChild;
      expect(card).toHaveClass('rounded-lg');
      expect(card).toHaveClass('border');
      expect(card).toHaveClass('bg-card');
      expect(card).toHaveClass('shadow-sm');
    });
  });
});
