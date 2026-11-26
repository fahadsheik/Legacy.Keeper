import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import {
  ResponsiveMediaContainer,
  ResponsiveVideo,
  ResponsiveIframe,
  ASPECT_RATIOS,
} from './responsive-media';

describe('ResponsiveMediaContainer', () => {
  it('renders children with aspect ratio container', () => {
    render(
      <ResponsiveMediaContainer aspectRatio="16/9">
        <iframe data-testid="test-iframe" title="Test" />
      </ResponsiveMediaContainer>
    );
    
    expect(screen.getByTestId('test-iframe')).toBeInTheDocument();
  });

  it('applies default 16:9 aspect ratio', () => {
    const { container } = render(
      <ResponsiveMediaContainer>
        <iframe title="Test" />
      </ResponsiveMediaContainer>
    );
    
    const aspectContainer = container.querySelector('.aspect-\\[16\\/9\\]');
    expect(aspectContainer).toBeInTheDocument();
  });

  it('applies custom aspect ratio', () => {
    const { container } = render(
      <ResponsiveMediaContainer aspectRatio="4/3">
        <iframe title="Test" />
      </ResponsiveMediaContainer>
    );
    
    const aspectContainer = container.querySelector('.aspect-\\[4\\/3\\]');
    expect(aspectContainer).toBeInTheDocument();
  });

  it('applies rounded corners by default', () => {
    const { container } = render(
      <ResponsiveMediaContainer>
        <iframe title="Test" />
      </ResponsiveMediaContainer>
    );
    
    const aspectContainer = container.firstChild;
    expect(aspectContainer).toHaveClass('rounded-lg');
  });

  it('applies custom className', () => {
    const { container } = render(
      <ResponsiveMediaContainer className="custom-class">
        <iframe title="Test" />
      </ResponsiveMediaContainer>
    );
    
    const aspectContainer = container.firstChild;
    expect(aspectContainer).toHaveClass('custom-class');
  });

  it('makes child element fill container', () => {
    render(
      <ResponsiveMediaContainer>
        <iframe data-testid="test-iframe" title="Test" />
      </ResponsiveMediaContainer>
    );
    
    const iframe = screen.getByTestId('test-iframe');
    expect(iframe).toHaveClass('absolute', 'inset-0', 'h-full', 'w-full');
  });

  it('handles multiple children', () => {
    render(
      <ResponsiveMediaContainer>
        <iframe data-testid="iframe-1" title="Test 1" />
        <div data-testid="overlay">Overlay</div>
      </ResponsiveMediaContainer>
    );
    
    expect(screen.getByTestId('iframe-1')).toBeInTheDocument();
    expect(screen.getByTestId('overlay')).toBeInTheDocument();
  });
});

describe('ResponsiveVideo', () => {
  it('renders video element with src', () => {
    render(<ResponsiveVideo src="/video.mp4" />);
    
    const video = document.querySelector('video');
    expect(video).toBeInTheDocument();
    
    const source = video?.querySelector('source');
    expect(source).toHaveAttribute('src', '/video.mp4');
  });

  it('renders video with multiple sources', () => {
    const sources = [
      { src: '/video.mp4', type: 'video/mp4' },
      { src: '/video.webm', type: 'video/webm' },
      { src: '/video.ogv', type: 'video/ogg' },
    ];
    
    render(<ResponsiveVideo sources={sources} />);
    
    const video = document.querySelector('video');
    const sourceElements = video?.querySelectorAll('source');
    
    expect(sourceElements).toHaveLength(3);
    expect(sourceElements?.[0]).toHaveAttribute('src', '/video.mp4');
    expect(sourceElements?.[0]).toHaveAttribute('type', 'video/mp4');
    expect(sourceElements?.[1]).toHaveAttribute('src', '/video.webm');
    expect(sourceElements?.[1]).toHaveAttribute('type', 'video/webm');
  });

  it('applies default 16:9 aspect ratio', () => {
    const { container } = render(<ResponsiveVideo src="/video.mp4" />);
    
    const aspectContainer = container.querySelector('.aspect-\\[16\\/9\\]');
    expect(aspectContainer).toBeInTheDocument();
  });

  it('applies custom aspect ratio', () => {
    const { container } = render(
      <ResponsiveVideo src="/video.mp4" aspectRatio="1/1" />
    );
    
    const aspectContainer = container.querySelector('.aspect-\\[1\\/1\\]');
    expect(aspectContainer).toBeInTheDocument();
  });

  it('applies poster image', () => {
    render(<ResponsiveVideo src="/video.mp4" poster="/poster.jpg" />);
    
    const video = document.querySelector('video');
    expect(video).toHaveAttribute('poster', '/poster.jpg');
  });

  it('applies controls attribute', () => {
    render(<ResponsiveVideo src="/video.mp4" controls />);
    
    const video = document.querySelector('video');
    expect(video).toHaveAttribute('controls');
  });

  it('applies autoplay, muted, and loop attributes', () => {
    render(<ResponsiveVideo src="/video.mp4" autoPlay muted loop />);
    
    const video = document.querySelector('video');
    expect(video).toHaveAttribute('autoplay');
    // muted is a boolean property, check it directly
    expect(video?.muted).toBe(true);
    expect(video).toHaveAttribute('loop');
  });

  it('applies custom className to video', () => {
    render(<ResponsiveVideo src="/video.mp4" className="custom-video" />);
    
    const video = document.querySelector('video');
    expect(video).toHaveClass('custom-video');
  });

  it('applies custom containerClassName', () => {
    const { container } = render(
      <ResponsiveVideo src="/video.mp4" containerClassName="custom-container" />
    );
    
    const aspectContainer = container.firstChild;
    expect(aspectContainer).toHaveClass('custom-container');
  });

  it('applies object-cover class for proper scaling', () => {
    render(<ResponsiveVideo src="/video.mp4" />);
    
    const video = document.querySelector('video');
    expect(video).toHaveClass('object-cover');
  });

  it('displays fallback text for unsupported browsers', () => {
    const { container } = render(<ResponsiveVideo src="/video.mp4" />);
    
    const video = container.querySelector('video');
    expect(video?.textContent).toContain('Your browser does not support the video tag');
  });
});

describe('ResponsiveIframe', () => {
  it('renders iframe with src', () => {
    render(<ResponsiveIframe src="https://example.com" title="Test iframe" />);
    
    const iframe = screen.getByTitle('Test iframe');
    expect(iframe).toBeInTheDocument();
    expect(iframe).toHaveAttribute('src', 'https://example.com');
  });

  it('applies default 16:9 aspect ratio', () => {
    const { container } = render(
      <ResponsiveIframe src="https://example.com" title="Test" />
    );
    
    const aspectContainer = container.querySelector('.aspect-\\[16\\/9\\]');
    expect(aspectContainer).toBeInTheDocument();
  });

  it('applies custom aspect ratio', () => {
    const { container } = render(
      <ResponsiveIframe src="https://example.com" title="Test" aspectRatio="4/3" />
    );
    
    const aspectContainer = container.querySelector('.aspect-\\[4\\/3\\]');
    expect(aspectContainer).toBeInTheDocument();
  });

  it('shows loading skeleton initially', () => {
    const { container } = render(
      <ResponsiveIframe src="https://example.com" title="Test" />
    );
    
    const skeleton = container.querySelector('.animate-pulse');
    expect(skeleton).toBeInTheDocument();
  });

  it('hides loading skeleton after iframe loads', async () => {
    const { container } = render(
      <ResponsiveIframe src="https://example.com" title="Test" />
    );
    
    const iframe = screen.getByTitle('Test');
    fireEvent.load(iframe);
    
    await waitFor(() => {
      const skeleton = container.querySelector('.animate-pulse');
      expect(skeleton).not.toBeInTheDocument();
    });
  });

  it('applies custom className to iframe', () => {
    render(
      <ResponsiveIframe
        src="https://example.com"
        title="Test"
        className="custom-iframe"
      />
    );
    
    const iframe = screen.getByTitle('Test');
    expect(iframe).toHaveClass('custom-iframe');
  });

  it('applies custom containerClassName', () => {
    const { container } = render(
      <ResponsiveIframe
        src="https://example.com"
        title="Test"
        containerClassName="custom-container"
      />
    );
    
    const aspectContainer = container.firstChild;
    expect(aspectContainer).toHaveClass('custom-container');
  });

  it('applies border-0 class to remove default border', () => {
    render(<ResponsiveIframe src="https://example.com" title="Test" />);
    
    const iframe = screen.getByTitle('Test');
    expect(iframe).toHaveClass('border-0');
  });

  it('supports allowFullScreen attribute', () => {
    render(
      <ResponsiveIframe
        src="https://example.com"
        title="Test"
        allowFullScreen
      />
    );
    
    const iframe = screen.getByTitle('Test');
    expect(iframe).toHaveAttribute('allowfullscreen');
  });

  it('supports allow attribute for permissions', () => {
    render(
      <ResponsiveIframe
        src="https://example.com"
        title="Test"
        allow="autoplay; fullscreen"
      />
    );
    
    const iframe = screen.getByTitle('Test');
    expect(iframe).toHaveAttribute('allow', 'autoplay; fullscreen');
  });

  it('supports loading attribute', () => {
    render(
      <ResponsiveIframe
        src="https://example.com"
        title="Test"
        loading="lazy"
      />
    );
    
    const iframe = screen.getByTitle('Test');
    expect(iframe).toHaveAttribute('loading', 'lazy');
  });
});

describe('ASPECT_RATIOS', () => {
  it('exports correct aspect ratio presets', () => {
    expect(ASPECT_RATIOS.SQUARE).toBe('1/1');
    expect(ASPECT_RATIOS.PORTRAIT).toBe('3/4');
    expect(ASPECT_RATIOS.LANDSCAPE).toBe('4/3');
    expect(ASPECT_RATIOS.WIDESCREEN).toBe('16/9');
    expect(ASPECT_RATIOS.ULTRAWIDE).toBe('21/9');
    expect(ASPECT_RATIOS.CINEMA).toBe('2.39/1');
  });

  it('can be used with ResponsiveVideo', () => {
    const { container } = render(
      <ResponsiveVideo src="/video.mp4" aspectRatio={ASPECT_RATIOS.SQUARE} />
    );
    
    const aspectContainer = container.querySelector('.aspect-\\[1\\/1\\]');
    expect(aspectContainer).toBeInTheDocument();
  });

  it('can be used with ResponsiveIframe', () => {
    const { container } = render(
      <ResponsiveIframe
        src="https://example.com"
        title="Test"
        aspectRatio={ASPECT_RATIOS.ULTRAWIDE}
      />
    );
    
    const aspectContainer = container.querySelector('.aspect-\\[21\\/9\\]');
    expect(aspectContainer).toBeInTheDocument();
  });

  it('can be used with ResponsiveMediaContainer', () => {
    const { container } = render(
      <ResponsiveMediaContainer aspectRatio={ASPECT_RATIOS.CINEMA}>
        <iframe title="Test" />
      </ResponsiveMediaContainer>
    );
    
    const aspectContainer = container.querySelector('.aspect-\\[2\\.39\\/1\\]');
    expect(aspectContainer).toBeInTheDocument();
  });
});

describe('Integration Tests', () => {
  it('ResponsiveVideo works with all aspect ratio presets', () => {
    Object.entries(ASPECT_RATIOS).forEach(([name, ratio]) => {
      const { container } = render(
        <ResponsiveVideo src="/video.mp4" aspectRatio={ratio} />
      );
      
      // Check that aspect ratio class is applied
      const aspectContainer = container.querySelector(`[class*="aspect-"]`);
      expect(aspectContainer).toBeInTheDocument();
    });
  });

  it('ResponsiveIframe works with YouTube embed', () => {
    render(
      <ResponsiveIframe
        src="https://www.youtube.com/embed/dQw4w9WgXcQ"
        title="YouTube video"
        aspectRatio="16/9"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
    
    const iframe = screen.getByTitle('YouTube video');
    expect(iframe).toHaveAttribute('src', 'https://www.youtube.com/embed/dQw4w9WgXcQ');
    expect(iframe).toHaveAttribute('allowfullscreen');
  });

  it('ResponsiveMediaContainer works with custom content', () => {
    render(
      <ResponsiveMediaContainer aspectRatio="16/9">
        <div data-testid="custom-content" className="bg-black">
          Custom media content
        </div>
      </ResponsiveMediaContainer>
    );
    
    const content = screen.getByTestId('custom-content');
    expect(content).toBeInTheDocument();
    expect(content).toHaveClass('absolute', 'inset-0', 'h-full', 'w-full', 'bg-black');
  });
});
