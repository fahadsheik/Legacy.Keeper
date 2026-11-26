/**
 * Touch Feedback Tests
 * 
 * Tests for touch feedback utilities and component enhancements
 */

import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { getTouchFeedback, touchFeedbackVariants } from "@/lib/touch-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";

describe("Touch Feedback Utilities", () => {
  describe("getTouchFeedback", () => {
    it("should return default touch feedback classes", () => {
      const classes = getTouchFeedback();
      expect(classes).toContain("touch-manipulation");
      expect(classes).toContain("active:scale-[0.98]");
    });

    it("should return button variant classes", () => {
      const classes = getTouchFeedback("button");
      expect(classes).toContain("touch-manipulation");
      expect(classes).toContain("active:scale-[0.97]");
    });

    it("should return card variant classes", () => {
      const classes = getTouchFeedback("card");
      expect(classes).toContain("touch-manipulation");
      expect(classes).toContain("active:scale-[0.99]");
    });

    it("should merge custom classes", () => {
      const classes = getTouchFeedback("button", "bg-blue-500 text-white");
      expect(classes).toContain("touch-manipulation");
      expect(classes).toContain("bg-blue-500");
      expect(classes).toContain("text-white");
    });

    it("should return empty string for none variant", () => {
      const classes = getTouchFeedback("none");
      expect(classes).toBe("touch-manipulation");
    });
  });

  describe("touchFeedbackVariants", () => {
    it("should have all expected variants", () => {
      const expectedVariants = [
        "default",
        "button",
        "card",
        "link",
        "icon",
        "listItem",
        "input",
        "checkbox",
        "tab",
        "none",
      ];

      expectedVariants.forEach((variant) => {
        expect(touchFeedbackVariants).toHaveProperty(variant);
      });
    });

    it("should have transition classes for animated variants", () => {
      expect(touchFeedbackVariants.default).toContain("transition");
      expect(touchFeedbackVariants.button).toContain("transition");
      expect(touchFeedbackVariants.card).toContain("transition");
    });
  });
});

describe("Component Touch Feedback", () => {
  describe("Button", () => {
    it("should have touch-manipulation class", () => {
      render(<Button>Test Button</Button>);
      const button = screen.getByRole("button");
      expect(button.className).toContain("touch-manipulation");
    });

    it("should have active scale class", () => {
      render(<Button>Test Button</Button>);
      const button = screen.getByRole("button");
      expect(button.className).toContain("active:scale-[0.97]");
    });

    it("should have transition class", () => {
      render(<Button>Test Button</Button>);
      const button = screen.getByRole("button");
      expect(button.className).toContain("transition");
    });

    it("should have variant-specific active states", () => {
      const { rerender } = render(<Button variant="default">Test</Button>);
      let button = screen.getByRole("button");
      expect(button.className).toContain("active:bg-primary/80");

      rerender(<Button variant="destructive">Test</Button>);
      button = screen.getByRole("button");
      expect(button.className).toContain("active:bg-destructive/80");

      rerender(<Button variant="outline">Test</Button>);
      button = screen.getByRole("button");
      expect(button.className).toContain("active:bg-accent/70");
    });
  });

  describe("Input", () => {
    it("should have touch-manipulation class", () => {
      render(<Input placeholder="Test Input" />);
      const input = screen.getByPlaceholderText("Test Input");
      expect(input.className).toContain("touch-manipulation");
    });

    it("should have transition class", () => {
      render(<Input placeholder="Test Input" />);
      const input = screen.getByPlaceholderText("Test Input");
      expect(input.className).toContain("transition");
    });

    it("should have focus-visible ring classes", () => {
      render(<Input placeholder="Test Input" />);
      const input = screen.getByPlaceholderText("Test Input");
      expect(input.className).toContain("focus-visible:ring-2");
    });
  });

  describe("Checkbox", () => {
    it("should have touch-manipulation class", () => {
      render(<Checkbox aria-label="Test Checkbox" />);
      const checkbox = screen.getByRole("checkbox");
      expect(checkbox.className).toContain("touch-manipulation");
    });

    it("should have active scale class", () => {
      render(<Checkbox aria-label="Test Checkbox" />);
      const checkbox = screen.getByRole("checkbox");
      expect(checkbox.className).toContain("active:scale-95");
    });

    it("should have transition class", () => {
      render(<Checkbox aria-label="Test Checkbox" />);
      const checkbox = screen.getByRole("checkbox");
      expect(checkbox.className).toContain("transition");
    });
  });

  describe("Card", () => {
    it("should not have touch feedback by default", () => {
      const { container } = render(<Card>Test Card</Card>);
      const card = container.firstChild as HTMLElement;
      expect(card?.className).not.toContain("active:scale");
    });

    it("should have touch feedback when clickable", () => {
      const { container } = render(<Card clickable>Test Card</Card>);
      const card = container.firstChild as HTMLElement;
      expect(card?.className).toContain("active:scale-[0.99]");
      expect(card?.className).toContain("touch-manipulation");
    });

    it("should have cursor-pointer when clickable", () => {
      const { container } = render(<Card clickable>Test Card</Card>);
      const card = container.firstChild as HTMLElement;
      expect(card?.className).toContain("cursor-pointer");
    });
  });
});

describe("Touch Target Sizes", () => {
  it("Button should have minimum 44px height", () => {
    render(<Button>Test Button</Button>);
    const button = screen.getByRole("button");
    expect(button.className).toContain("h-11"); // 44px
  });

  it("Input should have minimum 44px height", () => {
    render(<Input placeholder="Test Input" />);
    const input = screen.getByPlaceholderText("Test Input");
    expect(input.className).toContain("h-11"); // 44px
  });

  it("Icon button should have minimum 44px dimensions", () => {
    render(<Button size="icon">X</Button>);
    const button = screen.getByRole("button");
    expect(button.className).toContain("h-11"); // 44px
    expect(button.className).toContain("w-11"); // 44px
  });
});

describe("Accessibility", () => {
  it("Button should have focus-visible ring", () => {
    render(<Button>Test Button</Button>);
    const button = screen.getByRole("button");
    expect(button.className).toContain("focus-visible:ring-2");
  });

  it("Input should have focus-visible ring", () => {
    render(<Input placeholder="Test Input" />);
    const input = screen.getByPlaceholderText("Test Input");
    expect(input.className).toContain("focus-visible:ring-2");
  });

  it("Checkbox should have focus-visible ring", () => {
    render(<Checkbox aria-label="Test Checkbox" />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox.className).toContain("focus-visible:ring-2");
  });
});

describe("Performance", () => {
  it("should use transform for animations (hardware accelerated)", () => {
    const classes = getTouchFeedback("button");
    expect(classes).toContain("scale");
    expect(classes).not.toContain("width");
    expect(classes).not.toContain("height");
  });

  it("should have short transition durations", () => {
    expect(touchFeedbackVariants.button).toContain("duration-100");
    expect(touchFeedbackVariants.input).toContain("duration-150");
  });
});
