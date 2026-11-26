"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface ResponsiveMediaContainerProps {
  children: React.ReactNode;
  /**
   * Aspect ratio for the media container (e.g., "16/9", "4/3", "1/1", "21/9")
   * @default "16/9"
   */
  aspectRatio?: string;
  /**
   * Additional className for the container
   */
  className?: string;
}

/**
 * ResponsiveMediaContainer component for videos and embedded media
 * 
 * Features:
 * - Maintains responsive aspect ratio across all viewports
 * - Ensures embedded media (iframe, video) scales properly
 * - Prevents layout shift during loading
 * 
 * @example
 * ```tsx
 * <ResponsiveMediaContainer aspectRatio="16/9">
 *   <iframe
 *     src="https://www.youtube.com/embed/..."
 *     title="Video title"
 *     allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
 *     allowFullScreen
 *   />
 * </ResponsiveMediaContainer>
 * ```
 */
export function ResponsiveMediaContainer({
  children,
  aspectRatio = "16/9",
  className,
}: ResponsiveMediaContainerProps) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-lg",
        `aspect-[${aspectRatio}]`,
        className
      )}
    >
      <div className="absolute inset-0">
        {React.Children.map(children, (child) => {
          if (React.isValidElement(child)) {
            // Clone child and add responsive classes
            return React.cloneElement(child as React.ReactElement<any>, {
              className: cn(
                "absolute inset-0 h-full w-full",
                (child as React.ReactElement<any>).props.className
              ),
            });
          }
          return child;
        })}
      </div>
    </div>
  );
}

interface ResponsiveVideoProps
  extends React.VideoHTMLAttributes<HTMLVideoElement> {
  /**
   * Aspect ratio for the video container (e.g., "16/9", "4/3", "1/1")
   * @default "16/9"
   */
  aspectRatio?: string;
  /**
   * Video source URL or array of sources
   */
  src?: string;
  sources?: Array<{ src: string; type: string }>;
  /**
   * Poster image URL
   */
  poster?: string;
  /**
   * Container className
   */
  containerClassName?: string;
}

/**
 * ResponsiveVideo component with aspect ratio preservation
 * 
 * Features:
 * - Maintains responsive aspect ratio
 * - Supports multiple video sources
 * - Poster image support
 * - Native video controls
 * 
 * @example
 * ```tsx
 * <ResponsiveVideo
 *   aspectRatio="16/9"
 *   poster="/poster.jpg"
 *   sources={[
 *     { src: "/video.mp4", type: "video/mp4" },
 *     { src: "/video.webm", type: "video/webm" }
 *   ]}
 *   controls
 * />
 * ```
 */
export function ResponsiveVideo({
  aspectRatio = "16/9",
  src,
  sources,
  poster,
  containerClassName,
  className,
  ...props
}: ResponsiveVideoProps) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-lg",
        `aspect-[${aspectRatio}]`,
        containerClassName
      )}
    >
      <video
        className={cn(
          "absolute inset-0 h-full w-full object-cover",
          className
        )}
        poster={poster}
        {...props}
      >
        {src && <source src={src} />}
        {sources?.map((source, index) => (
          <source key={index} src={source.src} type={source.type} />
        ))}
        Your browser does not support the video tag.
      </video>
    </div>
  );
}

interface ResponsiveIframeProps
  extends React.IframeHTMLAttributes<HTMLIFrameElement> {
  /**
   * Aspect ratio for the iframe container (e.g., "16/9", "4/3", "1/1")
   * @default "16/9"
   */
  aspectRatio?: string;
  /**
   * Container className
   */
  containerClassName?: string;
}

/**
 * ResponsiveIframe component for embedded content
 * 
 * Features:
 * - Maintains responsive aspect ratio
 * - Properly scales embedded content (YouTube, Vimeo, etc.)
 * - Loading state with skeleton
 * 
 * @example
 * ```tsx
 * <ResponsiveIframe
 *   aspectRatio="16/9"
 *   src="https://www.youtube.com/embed/..."
 *   title="Video title"
 *   allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
 *   allowFullScreen
 * />
 * ```
 */
export function ResponsiveIframe({
  aspectRatio = "16/9",
  containerClassName,
  className,
  ...props
}: ResponsiveIframeProps) {
  const [isLoading, setIsLoading] = React.useState(true);

  const handleLoad = React.useCallback(() => {
    setIsLoading(false);
  }, []);

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-lg",
        `aspect-[${aspectRatio}]`,
        containerClassName
      )}
    >
      {isLoading && (
        <div className="absolute inset-0 bg-muted animate-pulse" />
      )}
      <iframe
        className={cn(
          "absolute inset-0 h-full w-full border-0",
          className
        )}
        onLoad={handleLoad}
        {...props}
      />
    </div>
  );
}

/**
 * Common aspect ratio presets
 */
export const ASPECT_RATIOS = {
  SQUARE: "1/1",
  PORTRAIT: "3/4",
  LANDSCAPE: "4/3",
  WIDESCREEN: "16/9",
  ULTRAWIDE: "21/9",
  CINEMA: "2.39/1",
} as const;
