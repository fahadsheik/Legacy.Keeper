/**
 * ResponsiveModal Usage Examples
 * 
 * This file demonstrates how to use the ResponsiveModal component
 * which automatically switches between Sheet (mobile) and Dialog (desktop)
 * based on viewport size.
 */

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  ResponsiveModal,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
  ResponsiveModalDescription,
  ResponsiveModalFooter,
} from "@/components/ui/responsive-modal"

/**
 * Example 1: Basic ResponsiveModal
 * 
 * On mobile (< 768px): Renders as a bottom sheet taking 90% of viewport height
 * On desktop (≥ 768px): Renders as a centered dialog with max-width
 */
export function BasicResponsiveModalExample() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open Modal</Button>
      
      <ResponsiveModal open={open} onOpenChange={setOpen}>
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>Responsive Modal</ResponsiveModalTitle>
          <ResponsiveModalDescription>
            This modal adapts to your screen size. On mobile, it appears as a bottom sheet.
            On desktop, it appears as a centered dialog.
          </ResponsiveModalDescription>
        </ResponsiveModalHeader>
        
        <div className="py-4">
          <p className="text-sm text-muted-foreground">
            The close button (X) is automatically sized to 44x44px minimum for touch accessibility.
          </p>
        </div>
        
        <ResponsiveModalFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => setOpen(false)}>
            Confirm
          </Button>
        </ResponsiveModalFooter>
      </ResponsiveModal>
    </>
  )
}

/**
 * Example 2: Form in ResponsiveModal
 * 
 * Demonstrates using a form inside the responsive modal
 */
export function FormResponsiveModalExample() {
  const [open, setOpen] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle form submission
    setOpen(false)
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>Add Item</Button>
      
      <ResponsiveModal open={open} onOpenChange={setOpen}>
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>Add New Item</ResponsiveModalTitle>
          <ResponsiveModalDescription>
            Fill in the details below to add a new item.
          </ResponsiveModalDescription>
        </ResponsiveModalHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">
              Name
            </label>
            <input
              id="name"
              type="text"
              className="w-full h-11 px-3 rounded-md border border-input bg-background"
              placeholder="Enter name"
            />
          </div>
          
          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description
            </label>
            <textarea
              id="description"
              className="w-full min-h-[80px] px-3 py-2 rounded-md border border-input bg-background"
              placeholder="Enter description"
            />
          </div>
          
          <ResponsiveModalFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Save
            </Button>
          </ResponsiveModalFooter>
        </form>
      </ResponsiveModal>
    </>
  )
}

/**
 * Example 3: Scrollable Content
 * 
 * Demonstrates how the modal handles content that exceeds viewport height
 */
export function ScrollableResponsiveModalExample() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>View Terms</Button>
      
      <ResponsiveModal open={open} onOpenChange={setOpen}>
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>Terms and Conditions</ResponsiveModalTitle>
          <ResponsiveModalDescription>
            Please read our terms and conditions carefully.
          </ResponsiveModalDescription>
        </ResponsiveModalHeader>
        
        <div className="space-y-4 py-4">
          {Array.from({ length: 20 }).map((_, i) => (
            <p key={i} className="text-sm text-muted-foreground">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod
              tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam,
              quis nostrud exercitation ullamco laboris.
            </p>
          ))}
        </div>
        
        <ResponsiveModalFooter>
          <Button onClick={() => setOpen(false)}>
            I Agree
          </Button>
        </ResponsiveModalFooter>
      </ResponsiveModal>
    </>
  )
}

/**
 * Example 4: Custom Styling
 * 
 * Demonstrates applying custom classes to the modal
 */
export function CustomStyledResponsiveModalExample() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open Custom Modal</Button>
      
      <ResponsiveModal 
        open={open} 
        onOpenChange={setOpen}
        className="sm:max-w-2xl" // Custom max-width on desktop
      >
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>Custom Styled Modal</ResponsiveModalTitle>
          <ResponsiveModalDescription>
            This modal has a custom max-width on desktop viewports.
          </ResponsiveModalDescription>
        </ResponsiveModalHeader>
        
        <div className="py-4">
          <p className="text-sm">
            You can customize the modal by passing a className prop.
            On mobile, it will still be full-screen for optimal touch interaction.
          </p>
        </div>
        
        <ResponsiveModalFooter>
          <Button onClick={() => setOpen(false)}>
            Close
          </Button>
        </ResponsiveModalFooter>
      </ResponsiveModal>
    </>
  )
}
