"use client";

import * as React from "react";
import Image, { ImageProps } from "next/image";
import { cn } from "@/lib/utils";
import { useMediaQuery } from "@/hooks/use-media-query";

interface ResponsiveImageProps extends Omit<ImageProps, "src" | "alt"> {
  src: string;
  alt: string;
  /**
   * Aspect ratio for the image container (e.g., "16/9", "4/3", "1/1")
   * Preserves aspect ratio and prevents layout shift
   */
  aspectRatio?: string;
  /**
   * Enable lazy loading for below-the-fold images
   * @default true
   */
  lazy?: boolean;
  /**
   * Fallback image URL or element to display on error
   */
  fallback?: string | React.ReactNode;
  /**
   * Callback when image fails to load
   */
  onError?: (error: React.SyntheticEvent<HTMLImageElement, Event>) => void;
  /**
   * Container className for aspect ratio wrapper
   */
  containerClassName?: string;
}

/**
 * ResponsiveImage component with aspect ratio preservation, lazy loading, and error handling
 * 
 * Features:
 * - Maintains aspect ratio to prevent layout shift
 * - Lazy loading for below-the-fold images
 * - Error handling with fallback support
 * - Responsive sizing across all viewports
 * 
 * @example
 * ```tsx
 * <ResponsiveImage
 *   src="/hero.jpg"
 *   alt="Hero image"
 *   aspectRatio="16/9"
 *   lazy={true}
 *   fallback="/placeholder.jpg"
 * />
 * ```
 */
export function ResponsiveImage({
  src,
  alt,
  aspectRatio,
  lazy = true,
  fallback,
  onError,
  containerClassName,
  className,
  ...props
}: ResponsiveImageProps) {
  const [error, setError] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);

  const handleError = React.useCallback(
    (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
      setError(true);
      setIsLoading(false);
      onError?.(e);
      
      // Log error for monitoring
      console.error("Image load failed:", { src, alt });
    },
    [src, alt, onError]
  );

  const handleLoad = React.useCallback(() => {
    setIsLoading(false);
  }, []);

  // Render fallback if error occurred
  if (error && fallback) {
    if (typeof fallback === "string") {
      return (
        <div
          className={cn(
            "relative w-full overflow-hidden",
            aspectRatio && `aspect-[${aspectRatio}]`,
            containerClassName
          )}
        >
          <Image
            src={fallback}
            alt={`${alt} (fallback)`}
            fill
            className={cn("object-cover", className)}
            {...props}
          />
        </div>
      );
    }
    return <>{fallback}</>;
  }

  // Render with aspect ratio container
  if (aspectRatio) {
    return (
      <div
        className={cn(
          "relative w-full overflow-hidden",
          `aspect-[${aspectRatio}]`,
          containerClassName
        )}
      >
        {isLoading && (
          <div className="absolute inset-0 bg-muted animate-pulse" />
        )}
        <Image
          src={src}
          alt={alt}
          fill
          loading={lazy ? "lazy" : "eager"}
          className={cn(
            "object-cover transition-opacity duration-300",
            isLoading ? "opacity-0" : "opacity-100",
            className
          )}
          onError={handleError}
          onLoad={handleLoad}
          {...props}
        />
      </div>
    );
  }

  // Render without aspect ratio container
  return (
    <>
      {isLoading && (
        <div className="absolute inset-0 bg-muted animate-pulse" />
      )}
      <Image
        src={src}
        alt={alt}
        loading={lazy ? "lazy" : "eager"}
        className={cn(
          "transition-opacity duration-300",
          isLoading ? "opacity-0" : "opacity-100",
          className
        )}
        onError={handleError}
        onLoad={handleLoad}
        {...props}
      />
    </>
  );
}

interface ResponsiveAvatarProps {
  src?: string;
  alt: string;
  fallback?: React.ReactNode;
  /**
   * Size variant - automatically adjusts based on viewport
   * - sm: 32px mobile, 36px desktop
   * - md: 40px mobile, 48px desktop (default)
   * - lg: 48px mobile, 64px desktop
   * - xl: 64px mobile, 80px desktop
   */
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  onError?: (error: React.SyntheticEvent<HTMLImageElement, Event>) => void;
}

const avatarSizeClasses = {
  sm: "h-8 w-8 sm:h-9 sm:w-9",
  md: "h-10 w-10 sm:h-12 sm:w-12",
  lg: "h-12 w-12 sm:h-16 sm:w-16",
  xl: "h-16 w-16 sm:h-20 sm:w-20",
};

/**
 * ResponsiveAvatar component with responsive sizing
 * 
 * Features:
 * - Responsive sizing based on viewport (smaller on mobile)
 * - Error handling with fallback support
 * - Lazy loading by default
 * 
 * @example
 * ```tsx
 * <ResponsiveAvatar
 *   src="/avatar.jpg"
 *   alt="User avatar"
 *   size="md"
 *   fallback={<UserIcon />}
 * />
 * ```
 */
export function ResponsiveAvatar({
  src,
  alt,
  fallback,
  size = "md",
  className,
  onError,
}: ResponsiveAvatarProps) {
  const [error, setError] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);

  const handleError = React.useCallback(
    (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
      setError(true);
      setIsLoading(false);
      onError?.(e);
      
      // Log error for monitoring
      console.error("Avatar load failed:", { src, alt });
    },
    [src, alt, onError]
  );

  const handleLoad = React.useCallback(() => {
    setIsLoading(false);
  }, []);

  // Render fallback if no src or error occurred
  if (!src || error) {
    return (
      <div
        className={cn(
          "relative flex shrink-0 overflow-hidden rounded-full bg-muted items-center justify-center",
          avatarSizeClasses[size],
          className
        )}
      >
        {fallback}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex shrink-0 overflow-hidden rounded-full",
        avatarSizeClasses[size],
        className
      )}
    >
      {isLoading && (
        <div className="absolute inset-0 bg-muted animate-pulse rounded-full" />
      )}
      <Image
        src={src}
        alt={alt}
        fill
        loading="lazy"
        className={cn(
          "object-cover transition-opacity duration-300",
          isLoading ? "opacity-0" : "opacity-100"
        )}
        onError={handleError}
        onLoad={handleLoad}
      />
    </div>
  );
}
