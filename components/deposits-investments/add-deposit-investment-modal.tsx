"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileUpload } from "@/components/file-upload"
import { addDepositInvestment } from "@/app/actions/deposits-investments"
import { getUserContacts } from "@/app/actions/contacts"
import type { Contact } from "@/app/actions/contacts"
import { useToast } from "@/components/ui/use-toast"
import { useSuccessModal } from "@/components/providers/success-modal-provider"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { getPocketBase } from "@/lib/pocketbase/client"
import { isFutureDate } from "@/lib/utils/age-validation"
import { ContactAutocomplete } from "@/components/ui/contact-autocomplete"

interface AddDepositInvestmentModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => Promise<void>
}

export function AddDepositInvestmentModal({ isOpen, onClose, onSuccess }: AddDepositInvestmentModalProps) {
  const [name, setName] = useState("")
  const [amount, setAmount] = useState("")
  const [investmentType, setInvestmentType] = useState<string>("")
  const [description, setDescription] = useState("")
  const [paidTo, setPaidTo] = useState("")
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [attachment, setAttachment] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [contacts, setContacts] = useState<Contact[]>([])
  const { toast } = useToast()
  const { showSuccess } = useSuccessModal()

  useEffect(() => {
    if (isOpen) {
      getUserContacts().then((res) => {
        if (res.success) setContacts(res.contacts)
      })
    }
  }, [isOpen])

  const resetForm = () => {
    setName("")
    setAmount("")
    setInvestmentType("")
    setDescription("")
    setPaidTo("")
    setDate(new Date().toISOString().split('T')[0])
    setAttachment(null)
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.append("name", name)
      formData.append("amount", amount)
      formData.append("investmentType", investmentType)
      formData.append("description", description)
      formData.append("paidTo", paidTo)
      formData.append("date", date)
      if (attachment) {
        formData.append("attachment", attachment)
      }

      const result = await addDepositInvestment(formData)

      if (result.success) {
        resetForm()
        onClose()
        showSuccess("Investment Added Successfully")
        onSuccess()
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to add deposit/investment",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error adding deposit/investment:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Investments or Deposit</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Investment Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="investmentType">Investment Type</Label>
              <Select value={investmentType} onValueChange={setInvestmentType} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Bank">Bank</SelectItem>
                  <SelectItem value="Gold">Gold</SelectItem>
                  <SelectItem value="Silver">Silver</SelectItem>
                  <SelectItem value="Shares">Shares</SelectItem>
                  <SelectItem value="Bond">Bond</SelectItem>
                  <SelectItem value="Property">Property</SelectItem>
                  <SelectItem value="DigitalAsset">Digital Asset</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="paidTo">Paid to</Label>
              <ContactAutocomplete
                id="paidTo"
                contacts={contacts}
                value={paidTo}
                onChange={setPaidTo}
                placeholder="Enter name or email"
                cacheKey="paid_to"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Investment Date</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Investment Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter details about this investment"
              className="min-h-[100px]"
            />
          </div>

          <div className="space-y-2">
            <Label>Attachment</Label>
            {attachment ? (
              <div className="border rounded-md p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-green-600 text-xs font-medium">{attachment.name}</span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-red-500"
                  onClick={() => setAttachment(null)}
                >
                  Remove
                </Button>
              </div>
            ) : (
              <FileUpload
                onFileChange={(file) => setAttachment(file)}
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                maxSize={5 * 1024 * 1024} // 5MB
              />
            )}
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
