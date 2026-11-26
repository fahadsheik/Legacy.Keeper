/**
 * Touch Feedback Utilities
 * 
 * Provides consistent visual feedback for touch interactions across all interactive elements.
 * Implements Requirement 13.3: Visual feedback for touch interactions
 */

import React from "react";
import { cn } from "@/lib/utils";

/**
 * Touch feedback variants for different interactive element types
 */
export const touchFeedbackVariants = {
  // Default touch feedback - subtle scale and opacity
  default: "active:scale-[0.98] active:opacity-90 transition-transform duration-100",
  
  // Button-specific feedback - scale with background change
  button: "active:scale-[0.97] transition-transform duration-100",
  
  // Card/clickable container feedback - subtle scale
  card: "active:scale-[0.99] transition-transform duration-150",
  
  // Link feedback - opacity change
  link: "active:opacity-70 transition-opacity duration-100",
  
  // Icon button feedback - scale with slight rotation
  icon: "active:scale-90 transition-transform duration-100",
  
  // List item feedback - background highlight
  listItem: "active:bg-accent/50 transition-colors duration-100",
  
  // Input field feedback - border highlight
  input: "focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-150",
  
  // Checkbox/Radio feedback - scale
  checkbox: "active:scale-95 transition-transform duration-100",
  
  // Tab feedback - background change
  tab: "active:bg-accent/70 transition-colors duration-100",
  
  // None - for elements that shouldn't have feedback
  none: "",
} as const;

export type TouchFeedbackVariant = keyof typeof touchFeedbackVariants;

/**
 * Get touch feedback classes for an interactive element
 * @param variant - The type of interactive element
 * @param customClasses - Additional custom classes
 * @returns Combined class string with touch feedback
 */
export function getTouchFeedback(
  variant: TouchFeedbackVariant = "default",
  customClasses?: string
): string {
  return cn(
    touchFeedbackVariants[variant],
    "touch-manipulation", // Optimizes touch events
    customClasses
  );
}

/**
 * Touch feedback wrapper component props
 */
export interface TouchFeedbackProps {
  variant?: TouchFeedbackVariant;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

/**
 * Higher-order function to add touch feedback to any component
 * @param Component - The component to wrap
 * @param defaultVariant - Default touch feedback variant
 * @returns Component with touch feedback
 */
export function withTouchFeedback<P extends Record<string, any>>(
  Component: React.ComponentType<P>,
  defaultVariant: TouchFeedbackVariant = "default"
) {
  return function TouchFeedbackComponent(props: P & { className?: string; disabled?: boolean }) {
    const { className, disabled, ...restProps } = props;
    const feedbackClasses = disabled
      ? ""
      : getTouchFeedback(defaultVariant, className);

    return React.createElement(Component, {
      ...restProps,
      className: cn(className, feedbackClasses),
    } as P);
  };
}

/**
 * Ripple effect configuration
 * For more advanced ripple effects, this can be extended with a custom hook
 */
export interface RippleConfig {
  color?: string;
  duration?: number;
  opacity?: number;
}

/**
 * Default ripple configuration
 */
export const defaultRippleConfig: RippleConfig = {
  color: "rgba(255, 255, 255, 0.3)",
  duration: 600,
  opacity: 0.3,
};

/**
 * Creates a ripple effect on touch/click
 * This is a simple implementation using CSS animations
 * For more complex ripple effects, consider using a library like react-ripples
 */
export function createRippleEffect(
  event: React.MouseEvent | React.TouchEvent,
  config: RippleConfig = defaultRippleConfig
): void {
  const target = event.currentTarget as HTMLElement;
  const rect = target.getBoundingClientRect();
  
  // Get touch/click position
  let x: number, y: number;
  if ('touches' in event) {
    x = event.touches[0].clientX - rect.left;
    y = event.touches[0].clientY - rect.top;
  } else {
    x = event.clientX - rect.left;
    y = event.clientY - rect.top;
  }

  // Create ripple element
  const ripple = document.createElement("span");
  const diameter = Math.max(rect.width, rect.height);
  const radius = diameter / 2;

  ripple.style.width = ripple.style.height = `${diameter}px`;
  ripple.style.left = `${x - radius}px`;
  ripple.style.top = `${y - radius}px`;
  ripple.style.position = "absolute";
  ripple.style.borderRadius = "50%";
  ripple.style.backgroundColor = config.color || defaultRippleConfig.color!;
  ripple.style.opacity = String(config.opacity || defaultRippleConfig.opacity);
  ripple.style.pointerEvents = "none";
  ripple.style.transform = "scale(0)";
  ripple.style.animation = `ripple ${config.duration || defaultRippleConfig.duration}ms ease-out`;
  ripple.classList.add("touch-ripple");

  // Ensure parent has position relative
  if (getComputedStyle(target).position === "static") {
    target.style.position = "relative";
  }
  target.style.overflow = "hidden";

  // Add ripple to element
  target.appendChild(ripple);

  // Remove ripple after animation
  setTimeout(() => {
    ripple.remove();
  }, config.duration || defaultRippleConfig.duration);
}

/**
 * Hook to add ripple effect to an element
 * Usage: const rippleHandler = useRipple();
 * Then add onMouseDown={rippleHandler} or onTouchStart={rippleHandler}
 */
export function useRipple(config?: RippleConfig) {
  return (event: React.MouseEvent | React.TouchEvent) => {
    createRippleEffect(event, config);
  };
}
