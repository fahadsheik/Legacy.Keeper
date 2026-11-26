import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ResponsiveImage, ResponsiveAvatar } from './responsive-image';

// Mock Next.js Image component
vi.mock('next/image', () => ({
  default: ({ src, alt, onError, onLoad, loading, fill, className, ...props }: any) => {
    return (
      <img
        src={src}
        alt={alt}
        onError={onError}
        onLoad={onLoad}
        data-loading={loading}
        data-fill={fill}
        className={className}
        {...props}
      />
    );
  },
}));

describe('ResponsiveImage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('renders image with correct src and alt text', () => {
      render(<ResponsiveImage src="/test.jpg" alt="Test image" />);
      
      const img = screen.getByAltText('Test image');
      expect(img).toBeInTheDocument();
      expect(img).toHaveAttribute('src', '/test.jpg');
    });

    it('applies lazy loading by default', () => {
      render(<ResponsiveImage src="/test.jpg" alt="Test image" />);
      
      const img = screen.getByAltText('Test image');
      expect(img).toHaveAttribute('data-loading', 'lazy');
    });

    it('disables lazy loading when lazy prop is false', () => {
      render(<ResponsiveImage src="/test.jpg" alt="Test image" lazy={false} />);
      
      const img = screen.getByAltText('Test image');
      expect(img).toHaveAttribute('data-loading', 'eager');
    });
  });

  describe('Aspect Ratio', () => {
    it('renders with aspect ratio container when aspectRatio is provided', () => {
      const { container } = render(
        <ResponsiveImage src="/test.jpg" alt="Test image" aspectRatio="16/9" />
      );
      
      const aspectContainer = container.querySelector('.aspect-\\[16\\/9\\]');
      expect(aspectContainer).toBeInTheDocument();
    });

    it('renders without aspect ratio container when aspectRatio is not provided', () => {
      const { container } = render(
        <ResponsiveImage src="/test.jpg" alt="Test image" />
      );
      
      const aspectContainer = container.querySelector('[class*="aspect-"]');
      expect(aspectContainer).toBeNull();
    });

    it('applies custom container className', () => {
      const { container } = render(
        <ResponsiveImage
          src="/test.jpg"
          alt="Test image"
          aspectRatio="16/9"
          containerClassName="custom-container"
        />
      );
      
      const aspectContainer = container.querySelector('.custom-container');
      expect(aspectContainer).toBeInTheDocument();
    });
  });

  describe('Loading States', () => {
    it('shows loading skeleton initially', () => {
      const { container } = render(
        <ResponsiveImage src="/test.jpg" alt="Test image" aspectRatio="16/9" />
      );
      
      const skeleton = container.querySelector('.animate-pulse');
      expect(skeleton).toBeInTheDocument();
    });

    it('hides loading skeleton after image loads', async () => {
      const { container } = render(
        <ResponsiveImage src="/test.jpg" alt="Test image" aspectRatio="16/9" />
      );
      
      const img = screen.getByAltText('Test image');
      fireEvent.load(img);
      
      await waitFor(() => {
        const skeleton = container.querySelector('.animate-pulse');
        expect(skeleton).not.toBeInTheDocument();
      });
    });

    it('applies opacity transition on load', async () => {
      render(<ResponsiveImage src="/test.jpg" alt="Test image" aspectRatio="16/9" />);
      
      const img = screen.getByAltText('Test image');
      expect(img).toHaveClass('opacity-0');
      
      fireEvent.load(img);
      
      await waitFor(() => {
        expect(img).toHaveClass('opacity-100');
      });
    });
  });

  describe('Error Handling', () => {
    it('displays fallback image on error', async () => {
      render(
        <ResponsiveImage
          src="/invalid.jpg"
          alt="Test image"
          aspectRatio="16/9"
          fallback="/fallback.jpg"
        />
      );
      
      const img = screen.getByAltText('Test image');
      fireEvent.error(img);
      
      await waitFor(() => {
        const fallbackImg = screen.getByAltText('Test image (fallback)');
        expect(fallbackImg).toBeInTheDocument();
        expect(fallbackImg).toHaveAttribute('src', '/fallback.jpg');
      });
    });

    it('displays custom fallback element on error', async () => {
      render(
        <ResponsiveImage
          src="/invalid.jpg"
          alt="Test image"
          aspectRatio="16/9"
          fallback={<div data-testid="custom-fallback">Fallback content</div>}
        />
      );
      
      const img = screen.getByAltText('Test image');
      fireEvent.error(img);
      
      await waitFor(() => {
        expect(screen.getByTestId('custom-fallback')).toBeInTheDocument();
      });
    });

    it('calls onError callback when image fails to load', () => {
      const onError = vi.fn();
      render(
        <ResponsiveImage
          src="/invalid.jpg"
          alt="Test image"
          onError={onError}
        />
      );
      
      const img = screen.getByAltText('Test image');
      fireEvent.error(img);
      
      expect(onError).toHaveBeenCalledTimes(1);
    });

    it('logs error to console when image fails', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      render(<ResponsiveImage src="/invalid.jpg" alt="Test image" />);
      
      const img = screen.getByAltText('Test image');
      fireEvent.error(img);
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Image load failed:',
        expect.objectContaining({ src: '/invalid.jpg', alt: 'Test image' })
      );
      
      consoleSpy.mockRestore();
    });
  });

  describe('Custom Styling', () => {
    it('applies custom className to image', () => {
      render(
        <ResponsiveImage
          src="/test.jpg"
          alt="Test image"
          className="custom-class"
        />
      );
      
      const img = screen.getByAltText('Test image');
      expect(img).toHaveClass('custom-class');
    });
  });
});

describe('ResponsiveAvatar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('renders avatar with image when src is provided', () => {
      render(<ResponsiveAvatar src="/avatar.jpg" alt="User avatar" />);
      
      const img = screen.getByAltText('User avatar');
      expect(img).toBeInTheDocument();
      expect(img).toHaveAttribute('src', '/avatar.jpg');
    });

    it('renders fallback when no src is provided', () => {
      render(
        <ResponsiveAvatar
          alt="User avatar"
          fallback={<div data-testid="fallback">FB</div>}
        />
      );
      
      expect(screen.getByTestId('fallback')).toBeInTheDocument();
      expect(screen.queryByAltText('User avatar')).not.toBeInTheDocument();
    });

    it('applies lazy loading by default', () => {
      render(<ResponsiveAvatar src="/avatar.jpg" alt="User avatar" />);
      
      const img = screen.getByAltText('User avatar');
      expect(img).toHaveAttribute('data-loading', 'lazy');
    });
  });

  describe('Responsive Sizing', () => {
    it('applies small size classes', () => {
      const { container } = render(
        <ResponsiveAvatar src="/avatar.jpg" alt="User avatar" size="sm" />
      );
      
      const avatarContainer = container.firstChild;
      expect(avatarContainer).toHaveClass('h-8', 'w-8', 'sm:h-9', 'sm:w-9');
    });

    it('applies medium size classes (default)', () => {
      const { container } = render(
        <ResponsiveAvatar src="/avatar.jpg" alt="User avatar" />
      );
      
      const avatarContainer = container.firstChild;
      expect(avatarContainer).toHaveClass('h-10', 'w-10', 'sm:h-12', 'sm:w-12');
    });

    it('applies large size classes', () => {
      const { container } = render(
        <ResponsiveAvatar src="/avatar.jpg" alt="User avatar" size="lg" />
      );
      
      const avatarContainer = container.firstChild;
      expect(avatarContainer).toHaveClass('h-12', 'w-12', 'sm:h-16', 'sm:w-16');
    });

    it('applies extra large size classes', () => {
      const { container } = render(
        <ResponsiveAvatar src="/avatar.jpg" alt="User avatar" size="xl" />
      );
      
      const avatarContainer = container.firstChild;
      expect(avatarContainer).toHaveClass('h-16', 'w-16', 'sm:h-20', 'sm:w-20');
    });
  });

  describe('Loading States', () => {
    it('shows loading skeleton initially', () => {
      const { container } = render(
        <ResponsiveAvatar src="/avatar.jpg" alt="User avatar" />
      );
      
      const skeleton = container.querySelector('.animate-pulse');
      expect(skeleton).toBeInTheDocument();
    });

    it('hides loading skeleton after image loads', async () => {
      const { container } = render(
        <ResponsiveAvatar src="/avatar.jpg" alt="User avatar" />
      );
      
      const img = screen.getByAltText('User avatar');
      fireEvent.load(img);
      
      await waitFor(() => {
        const skeleton = container.querySelector('.animate-pulse');
        expect(skeleton).not.toBeInTheDocument();
      });
    });
  });

  describe('Error Handling', () => {
    it('displays fallback on image error', async () => {
      render(
        <ResponsiveAvatar
          src="/invalid.jpg"
          alt="User avatar"
          fallback={<div data-testid="fallback">FB</div>}
        />
      );
      
      const img = screen.getByAltText('User avatar');
      fireEvent.error(img);
      
      await waitFor(() => {
        expect(screen.getByTestId('fallback')).toBeInTheDocument();
        expect(screen.queryByAltText('User avatar')).not.toBeInTheDocument();
      });
    });

    it('calls onError callback when image fails', () => {
      const onError = vi.fn();
      render(
        <ResponsiveAvatar
          src="/invalid.jpg"
          alt="User avatar"
          onError={onError}
        />
      );
      
      const img = screen.getByAltText('User avatar');
      fireEvent.error(img);
      
      expect(onError).toHaveBeenCalledTimes(1);
    });

    it('logs error to console when avatar fails', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      render(<ResponsiveAvatar src="/invalid.jpg" alt="User avatar" />);
      
      const img = screen.getByAltText('User avatar');
      fireEvent.error(img);
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Avatar load failed:',
        expect.objectContaining({ src: '/invalid.jpg', alt: 'User avatar' })
      );
      
      consoleSpy.mockRestore();
    });
  });

  describe('Styling', () => {
    it('applies rounded-full class for circular shape', () => {
      const { container } = render(
        <ResponsiveAvatar src="/avatar.jpg" alt="User avatar" />
      );
      
      const avatarContainer = container.firstChild;
      expect(avatarContainer).toHaveClass('rounded-full');
    });

    it('applies custom className', () => {
      const { container } = render(
        <ResponsiveAvatar
          src="/avatar.jpg"
          alt="User avatar"
          className="custom-class"
        />
      );
      
      const avatarContainer = container.firstChild;
      expect(avatarContainer).toHaveClass('custom-class');
    });
  });
});
