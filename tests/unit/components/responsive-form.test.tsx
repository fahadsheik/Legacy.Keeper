import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ResponsiveForm } from '@/components/forms/responsive-form';

describe('ResponsiveForm Component', () => {
  it('renders children correctly', () => {
    const { getByText } = render(
      <ResponsiveForm>
        <div>Test Child</div>
      </ResponsiveForm>
    );
    
    expect(getByText('Test Child')).toBeInTheDocument();
  });

  it('applies single column layout when layout is "single"', () => {
    const { container } = render(
      <ResponsiveForm layout="single">
        <div>Field 1</div>
        <div>Field 2</div>
      </ResponsiveForm>
    );
    
    const formContainer = container.firstChild as HTMLElement;
    expect(formContainer).toHaveClass('flex', 'flex-col', 'gap-4');
    expect(formContainer).not.toHaveClass('grid');
  });

  it('applies double column layout when layout is "double"', () => {
    const { container } = render(
      <ResponsiveForm layout="double">
        <div>Field 1</div>
        <div>Field 2</div>
      </ResponsiveForm>
    );
    
    const formContainer = container.firstChild as HTMLElement;
    expect(formContainer).toHaveClass('grid', 'grid-cols-1', 'md:grid-cols-2', 'gap-4');
  });

  it('applies auto layout (defaults to double) when layout is "auto"', () => {
    const { container } = render(
      <ResponsiveForm layout="auto">
        <div>Field 1</div>
        <div>Field 2</div>
      </ResponsiveForm>
    );
    
    const formContainer = container.firstChild as HTMLElement;
    expect(formContainer).toHaveClass('grid', 'grid-cols-1', 'md:grid-cols-2', 'gap-4');
  });

  it('defaults to auto layout when no layout prop is provided', () => {
    const { container } = render(
      <ResponsiveForm>
        <div>Field 1</div>
        <div>Field 2</div>
      </ResponsiveForm>
    );
    
    const formContainer = container.firstChild as HTMLElement;
    expect(formContainer).toHaveClass('grid', 'grid-cols-1', 'md:grid-cols-2', 'gap-4');
  });

  it('accepts and applies custom className', () => {
    const { container } = render(
      <ResponsiveForm className="custom-class">
        <div>Field 1</div>
      </ResponsiveForm>
    );
    
    const formContainer = container.firstChild as HTMLElement;
    expect(formContainer).toHaveClass('custom-class');
  });

  it('forwards ref correctly', () => {
    const ref = { current: null };
    render(
      <ResponsiveForm ref={ref}>
        <div>Field 1</div>
      </ResponsiveForm>
    );
    
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
});
