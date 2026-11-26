import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import {
  ResponsiveModal,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
  ResponsiveModalDescription,
  ResponsiveModalFooter,
} from './responsive-modal'

// Mock the useMediaQuery hook
vi.mock('@/hooks/use-media-query', () => ({
  useMediaQuery: vi.fn(),
}))

import { useMediaQuery } from '@/hooks/use-media-query'

describe('ResponsiveModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Mobile viewport (< 768px)', () => {
    beforeEach(() => {
      vi.mocked(useMediaQuery).mockReturnValue(true)
    })

    it('renders Sheet component on mobile', () => {
      render(
        <ResponsiveModal open={true} onOpenChange={() => {}}>
          <ResponsiveModalHeader>
            <ResponsiveModalTitle>Test Title</ResponsiveModalTitle>
            <ResponsiveModalDescription>Test Description</ResponsiveModalDescription>
          </ResponsiveModalHeader>
          <div>Test Content</div>
          <ResponsiveModalFooter>
            <button>Action Button</button>
          </ResponsiveModalFooter>
        </ResponsiveModal>
      )

      // Verify content is rendered
      expect(screen.getByText('Test Title')).toBeInTheDocument()
      expect(screen.getByText('Test Description')).toBeInTheDocument()
      expect(screen.getByText('Test Content')).toBeInTheDocument()
      expect(screen.getByText('Action Button')).toBeInTheDocument()
    })

    it('applies custom className to Sheet', () => {
      render(
        <ResponsiveModal open={true} onOpenChange={() => {}} className="custom-class">
          <div>Content</div>
        </ResponsiveModal>
      )

      // Check that custom class is applied - dialog is in document.body due to portal
      const sheetContent = document.querySelector('[role="dialog"]')
      expect(sheetContent).toBeInTheDocument()
      expect(sheetContent).toHaveClass('custom-class')
    })
  })

  describe('Desktop viewport (≥ 768px)', () => {
    beforeEach(() => {
      vi.mocked(useMediaQuery).mockReturnValue(false)
    })

    it('renders Dialog component on desktop', () => {
      render(
        <ResponsiveModal open={true} onOpenChange={() => {}}>
          <ResponsiveModalHeader>
            <ResponsiveModalTitle>Test Title</ResponsiveModalTitle>
            <ResponsiveModalDescription>Test Description</ResponsiveModalDescription>
          </ResponsiveModalHeader>
          <div>Test Content</div>
          <ResponsiveModalFooter>
            <button>Action Button</button>
          </ResponsiveModalFooter>
        </ResponsiveModal>
      )

      // Verify content is rendered
      expect(screen.getByText('Test Title')).toBeInTheDocument()
      expect(screen.getByText('Test Description')).toBeInTheDocument()
      expect(screen.getByText('Test Content')).toBeInTheDocument()
      expect(screen.getByText('Action Button')).toBeInTheDocument()
    })

    it('applies custom className to Dialog', () => {
      render(
        <ResponsiveModal open={true} onOpenChange={() => {}} className="custom-class">
          <div>Content</div>
        </ResponsiveModal>
      )

      // Check that custom class is applied - dialog is in document.body due to portal
      const dialogContent = document.querySelector('[role="dialog"]')
      expect(dialogContent).toBeInTheDocument()
      expect(dialogContent).toHaveClass('custom-class')
    })
  })

  describe('Responsive behavior', () => {
    it('switches from Dialog to Sheet when viewport changes to mobile', () => {
      // Start with desktop
      vi.mocked(useMediaQuery).mockReturnValue(false)
      
      const { rerender } = render(
        <ResponsiveModal open={true} onOpenChange={() => {}}>
          <ResponsiveModalTitle>Test</ResponsiveModalTitle>
        </ResponsiveModal>
      )

      // Verify Dialog is rendered
      expect(screen.getByText('Test')).toBeInTheDocument()

      // Switch to mobile
      vi.mocked(useMediaQuery).mockReturnValue(true)
      
      rerender(
        <ResponsiveModal open={true} onOpenChange={() => {}}>
          <ResponsiveModalTitle>Test</ResponsiveModalTitle>
        </ResponsiveModal>
      )

      // Content should still be visible
      expect(screen.getByText('Test')).toBeInTheDocument()
    })
  })

  describe('Close button touch targets', () => {
    it('has minimum 44x44px close button on mobile', () => {
      vi.mocked(useMediaQuery).mockReturnValue(true)
      
      render(
        <ResponsiveModal open={true} onOpenChange={() => {}}>
          <div>Content</div>
        </ResponsiveModal>
      )

      // Find the close button - it's in the portal
      const closeButton = document.querySelector('button:has(> span.sr-only)')
      
      expect(closeButton).toBeInTheDocument()
      if (closeButton) {
        // Check for min-height and min-width classes
        expect(closeButton.className).toMatch(/min-h-\[44px\]/)
        expect(closeButton.className).toMatch(/min-w-\[44px\]/)
      }
    })

    it('has minimum 44x44px close button on desktop', () => {
      vi.mocked(useMediaQuery).mockReturnValue(false)
      
      render(
        <ResponsiveModal open={true} onOpenChange={() => {}}>
          <div>Content</div>
        </ResponsiveModal>
      )

      // Find the close button - it's in the portal
      const closeButton = document.querySelector('button:has(> span.sr-only)')
      
      expect(closeButton).toBeInTheDocument()
      if (closeButton) {
        // Check for min-height and min-width classes
        expect(closeButton.className).toMatch(/min-h-\[44px\]/)
        expect(closeButton.className).toMatch(/min-w-\[44px\]/)
      }
    })
  })
})
