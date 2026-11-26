"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { X } from "lucide-react"
import { FileUpload } from "@/components/file-upload"
import { addInsurance } from "@/app/actions/insurance"
import { useToast } from "@/components/ui/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { isFutureDate } from "@/lib/utils/age-validation"

export function AddInsuranceModal({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null)
  const [attachmentName, setAttachmentName] = useState<string | null>(null)
  const { toast } = useToast()

  const handleOpenDialog = () => {
    setOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    const formData = new FormData(e.currentTarget)

    // Add the date in ISO format
    formData.set("date", date)

    // Pass file for upload in the action
    if (attachmentFile) {
      formData.set("attachmentFile", attachmentFile)
    }

    try {
      const result = await addInsurance(formData)

      if (result.success) {
        toast({ title: "Success", description: "Insurance added successfully" })
        setOpen(false)
        setDate(new Date().toISOString().split('T')[0])
        setAttachmentFile(null)
        setAttachmentName(null)
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to add insurance",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error adding insurance:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleFileUpload = (file: File | null) => {
    setAttachmentFile(file)
    setAttachmentName(file?.name ?? null)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div onClick={handleOpenDialog}>{children}</div>
      </DialogTrigger>
      <DialogContent className="max-w-[500px] max-h-[90vh] overflow-y-auto p-4">
        <DialogHeader className="pb-2">
          <DialogTitle>Add New Insurance</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Insurance Name</Label>
            <Input id="name" name="name" placeholder="Health" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="insuranceType">Insurance Type</Label>
            <Select name="insuranceType" required defaultValue="Content">
              <SelectTrigger id="insuranceType">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Life">Life Insurance</SelectItem>
                <SelectItem value="Health">Health Insurance</SelectItem>
                <SelectItem value="Term">Term Insurance</SelectItem>
                <SelectItem value="Auto">Auto Insurance</SelectItem>
                <SelectItem value="Property">Property</SelectItem>
                <SelectItem value="Content">Content</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Insurance Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input id="amount" name="amount" type="number" placeholder="5000" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="coveragePeriod">Insurance Coverage Period Time</Label>
            <Select name="coveragePeriod">
              <SelectTrigger>
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1 month">1 month</SelectItem>
                <SelectItem value="3 months">3 months</SelectItem>
                <SelectItem value="6 months">6 months</SelectItem>
                <SelectItem value="1 year">1 year</SelectItem>
                <SelectItem value="2 years">2 years</SelectItem>
                <SelectItem value="5 years">5 years</SelectItem>
                <SelectItem value="10 years">10 years</SelectItem>
                <SelectItem value="Lifetime">Lifetime</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Purpose/Description</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Enter insurance description"
              className="min-h-[80px] resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label>Government ID</Label>
            <div className="border rounded-md p-3">
              {attachmentName ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm truncate max-w-[200px]">{attachmentName}</span>
                  <Button type="button" variant="ghost" size="sm" onClick={() => { setAttachmentFile(null); setAttachmentName(null) }}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <FileUpload bucket="insurance" onFileChange={handleFileUpload} accept=".pdf,.jpg,.jpeg,.png" />
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" className="bg-blue-900 hover:bg-blue-800" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
