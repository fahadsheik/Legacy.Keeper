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
import { updateDepositInvestment } from "@/app/actions/deposits-investments"
import { getUserContacts } from "@/app/actions/contacts"
import type { Contact } from "@/app/actions/contacts"
import { useToast } from "@/components/ui/use-toast"
import { useSuccessModal } from "@/components/providers/success-modal-provider"
import type { DepositInvestment } from "@/lib/pocketbase/types"
import { isFutureDate } from "@/lib/utils/age-validation"
import { ContactAutocomplete } from "@/components/ui/contact-autocomplete"

interface EditDepositInvestmentModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => Promise<void>
  depositInvestment: DepositInvestment
}

export function EditDepositInvestmentModal({
  isOpen,
  onClose,
  onSuccess,
  depositInvestment,
}: EditDepositInvestmentModalProps) {
  const [name, setName] = useState(depositInvestment.name)
  const [amount, setAmount] = useState(depositInvestment.amount.toString())
  const [investmentType, setInvestmentType] = useState<string>(depositInvestment.investment_type)
  const [description, setDescription] = useState(depositInvestment.description || "")
  const [paidTo, setPaidTo] = useState(depositInvestment.paid_to || "")
  const [date, setDate] = useState<string>(
    depositInvestment.date ? new Date(depositInvestment.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
  )
  const [maturityDate, setMaturityDate] = useState<Date | undefined>(
    depositInvestment.maturity_date ? new Date(depositInvestment.maturity_date) : undefined,
  )
  const [interestRate, setInterestRate] = useState(
    depositInvestment.interest_rate !== null ? depositInvestment.interest_rate.toString() : "",
  )
  const [expectedReturns, setExpectedReturns] = useState(
    depositInvestment.expected_returns !== null ? depositInvestment.expected_returns.toString() : "",
  )
  const [status, setStatus] = useState<string>(depositInvestment.status)
  const [attachment, setAttachment] = useState<File | null>(null)
  const [removeAttachment, setRemoveAttachment] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [contacts, setContacts] = useState<Contact[]>([])
  const { toast } = useToast()
  const { showSuccess } = useSuccessModal()

  // Update state when depositInvestment changes
  useEffect(() => {
    setName(depositInvestment.name)
    setAmount(depositInvestment.amount.toString())
    setInvestmentType(depositInvestment.investment_type)
    setDescription(depositInvestment.description || "")
    setPaidTo(depositInvestment.paid_to || "")
    setDate(depositInvestment.date ? new Date(depositInvestment.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0])
    setMaturityDate(depositInvestment.maturity_date ? new Date(depositInvestment.maturity_date) : undefined)
    setInterestRate(depositInvestment.interest_rate !== null ? depositInvestment.interest_rate.toString() : "")
    setExpectedReturns(depositInvestment.expected_returns !== null ? depositInvestment.expected_returns.toString() : "")
    setStatus(depositInvestment.status)
    setAttachment(null)
    setRemoveAttachment(false)
  }, [depositInvestment])

  useEffect(() => {
    if (isOpen) {
      getUserContacts().then((res) => {
        if (res.success) setContacts(res.contacts)
      })
    }
  }, [isOpen])

  const handleRemoveAttachment = () => {
    setAttachment(null)
    setRemoveAttachment(true)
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
      if (attachment && attachment.size > 0) {
        formData.append("attachment", attachment)
      }
      if (removeAttachment) {
        formData.append("removeAttachment", "true")
      }

      const result = await updateDepositInvestment(depositInvestment.id, formData)

      if (result.success) {
        onClose()
        showSuccess("Investment Updated Successfully")
        onSuccess()
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to update deposit/investment",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error updating deposit/investment:", error)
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
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Investment or Deposit</DialogTitle>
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
            {attachment && attachment.size > 0 ? (
              <div className="border rounded-md p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-green-600 text-xs font-medium">{attachment.name}</span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-red-500"
                  onClick={handleRemoveAttachment}
                >
                  Remove
                </Button>
              </div>
            ) : depositInvestment.attachment_url && !removeAttachment ? (
              <div className="border rounded-md p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <a
                    href={depositInvestment.attachment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-xs"
                  >
                    View current attachment
                  </a>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-red-500"
                  onClick={handleRemoveAttachment}
                >
                  Remove
                </Button>
              </div>
            ) : (
              <FileUpload
                onFileChange={(file) => setAttachment(file)}
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                maxSize={5 * 1024 * 1024}
              />
            )}
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Updating..." : "Update"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
