import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FormMessage, FormItem, FormLabel, FormControl, Form } from '@/components/ui/form';
import { useForm, FormProvider } from 'react-hook-form';

describe('Form Component Enhancements', () => {
  describe('Input Component', () => {
    it('has minimum height of 44px (h-11)', () => {
      const { container } = render(<Input />);
      const input = container.querySelector('input');
      
      expect(input).toHaveClass('h-11');
    });

    it('maintains full width', () => {
      const { container } = render(<Input />);
      const input = container.querySelector('input');
      
      expect(input).toHaveClass('w-full');
    });

    it('applies custom className correctly', () => {
      const { container } = render(<Input className="custom-input" />);
      const input = container.querySelector('input');
      
      expect(input).toHaveClass('custom-input');
      expect(input).toHaveClass('h-11'); // Still has base classes
    });
  });

  describe('Button Component', () => {
    it('has minimum height of 44px (h-11) by default', () => {
      const { container } = render(<Button>Click me</Button>);
      const button = container.querySelector('button');
      
      expect(button).toHaveClass('h-11');
    });

    it('maintains h-11 for lg size', () => {
      const { container } = render(<Button size="lg">Click me</Button>);
      const button = container.querySelector('button');
      
      expect(button).toHaveClass('h-11');
    });

    it('has h-9 for sm size', () => {
      const { container } = render(<Button size="sm">Click me</Button>);
      const button = container.querySelector('button');
      
      expect(button).toHaveClass('h-9');
    });

    it('has h-11 and w-11 for icon size', () => {
      const { container } = render(<Button size="icon">X</Button>);
      const button = container.querySelector('button');
      
      expect(button).toHaveClass('h-11');
      expect(button).toHaveClass('w-11');
    });

    it('renders different variants correctly', () => {
      const variants = ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link'] as const;
      
      variants.forEach(variant => {
        const { container } = render(<Button variant={variant}>Button</Button>);
        const button = container.querySelector('button');
        expect(button).toBeInTheDocument();
        expect(button).toHaveClass('h-11'); // All variants maintain minimum height
      });
    });
  });

  describe('FormMessage Component', () => {
    const TestFormWithMessage = ({ errorMessage }: { errorMessage?: string }) => {
      const form = useForm({
        defaultValues: { testField: '' }
      });

      return (
        <FormProvider {...form}>
          <form>
            <FormItem>
              <FormLabel>Test Field</FormLabel>
              <FormControl>
                <Input {...form.register('testField')} />
              </FormControl>
              <FormMessage>
                {errorMessage}
              </FormMessage>
            </FormItem>
          </form>
        </FormProvider>
      );
    };

    it('reserves minimum height of 20px to prevent layout shifts', () => {
      const { container } = render(<TestFormWithMessage />);
      const messageElement = container.querySelector('p[id$="-form-item-message"]');
      
      expect(messageElement).toBeInTheDocument();
      expect(messageElement).toHaveClass('min-h-[20px]');
    });

    it('displays error message when present', () => {
      const { getByText } = render(<TestFormWithMessage errorMessage="This field is required" />);
      
      expect(getByText('This field is required')).toBeInTheDocument();
    });

    it('maintains min-height even when no error is present', () => {
      const { container } = render(<TestFormWithMessage />);
      const messageElement = container.querySelector('p[id$="-form-item-message"]');
      
      expect(messageElement).toHaveClass('min-h-[20px]');
    });

    it('applies text-destructive class for error styling', () => {
      const { container } = render(<TestFormWithMessage errorMessage="Error" />);
      const messageElement = container.querySelector('p[id$="-form-item-message"]');
      
      expect(messageElement).toHaveClass('text-destructive');
    });
  });

  describe('FormItem Component', () => {
    const TestFormItem = () => {
      const form = useForm();
      
      return (
        <FormProvider {...form}>
          <form>
            <FormItem>
              <FormLabel>Label</FormLabel>
              <FormControl>
                <Input />
              </FormControl>
            </FormItem>
          </form>
        </FormProvider>
      );
    };

    it('maintains space-y-2 for label above input layout', () => {
      const { container } = render(<TestFormItem />);
      
      const formItem = container.querySelector('div[class*="space-y-2"]');
      expect(formItem).toBeInTheDocument();
      expect(formItem).toHaveClass('space-y-2');
    });
  });
});
