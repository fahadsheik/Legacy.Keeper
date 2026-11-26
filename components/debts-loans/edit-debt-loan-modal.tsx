"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Lock, Upload, X } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import type { DebtLoan } from "@/lib/pocketbase/types"
import { updateDebtLoan } from "@/app/actions/debts-loans"
import { getUserContacts } from "@/app/actions/contacts"
import type { Contact } from "@/app/actions/contacts"
import { ContactAutocomplete } from "@/components/ui/contact-autocomplete"

interface EditDebtLoanModalProps {
  isOpen: boolean
  onClose: () => void
  debtLoan: DebtLoan
  onSuccess?: () => void
}

export function EditDebtLoanModal({ isOpen, onClose, debtLoan, onSuccess }: EditDebtLoanModalProps) {
  const [loading, setLoading] = useState(false)
  const [transactionType, setTransactionType] = useState<"Given" | "Received">(debtLoan.transaction_type)
  const [startDate, setStartDate] = useState<string>(new Date(debtLoan.start_date).toISOString().split('T')[0])
  const [dueDate, setDueDate] = useState<string>(debtLoan.due_date ? new Date(debtLoan.due_date).toISOString().split('T')[0] : '')
  const [fileName, setFileName] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [formData, setFormData] = useState({
    person: debtLoan.person,
    person_email: debtLoan.person_email || "",
    amount: debtLoan.amount.toString(),
    interest_rate: debtLoan.interest_rate?.toString() || "",
    interest_cycle: debtLoan.interest_cycle || "",
    interest: debtLoan.interest?.toString() || "",
    amount_due: debtLoan.amount_due?.toString() || "",
    payment_mode: debtLoan.payment_mode || "Online",
    security: debtLoan.security || "",
    purpose: debtLoan.purpose || "",
    status: debtLoan.status,
    attachment_url: debtLoan.attachment_url || "",
  })
  const [removeAttachment, setRemoveAttachment] = useState(false)
  const [contacts, setContacts] = useState<Contact[]>([])

  const isLocked = debtLoan.is_locked === true

  useEffect(() => {
    // Update form data when debtLoan changes
    setFormData({
      person: debtLoan.person,
      person_email: debtLoan.person_email || "",
      amount: debtLoan.amount.toString(),
      interest_rate: debtLoan.interest_rate?.toString() || "",
      interest_cycle: debtLoan.interest_cycle || "",
      interest: debtLoan.interest?.toString() || "",
      amount_due: debtLoan.amount_due?.toString() || "",
      payment_mode: debtLoan.payment_mode || "Online",
      security: debtLoan.security || "",
      purpose: debtLoan.purpose || "",
      status: debtLoan.status,
      attachment_url: debtLoan.attachment_url || "",
    })
    setTransactionType(debtLoan.transaction_type)
    setStartDate(new Date(debtLoan.start_date).toISOString().split('T')[0])
    setDueDate(debtLoan.due_date ? new Date(debtLoan.due_date).toISOString().split('T')[0] : '')
  }, [debtLoan])

  // Load contacts when modal opens
  useEffect(() => {
    if (isOpen) {
      getUserContacts().then((res) => {
        if (res.success) setContacts(res.contacts)
      })
    }
  }, [isOpen])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0]
      setFileName(file.name)
      setSelectedFile(file)
    }
  }

  const handleRemoveAttachment = () => {
    setSelectedFile(null)
    setFileName("")
    setFormData((prev) => ({ ...prev, attachment_url: "" }))
    setRemoveAttachment(true)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    try {
      const fd = new FormData()
      fd.set("person", formData.person)
      fd.set("person_email", formData.person_email)
      fd.set("amount", formData.amount)
      fd.set("interest_rate", formData.interest_rate)
      fd.set("interest_cycle", formData.interest_cycle)
      fd.set("interest", formData.interest)
      fd.set("amount_due", formData.amount_due)
      fd.set("start_date", startDate)
      if (dueDate) fd.set("due_date", dueDate)
      fd.set("payment_mode", formData.payment_mode)
      fd.set("security", formData.security)
      fd.set("purpose", formData.purpose)
      fd.set("status", formData.status)
      fd.set("transaction_type", transactionType)
      if (selectedFile) fd.set("attachment", selectedFile)
      if (removeAttachment) fd.set("removeAttachment", "true")

      const result = await updateDebtLoan(debtLoan.id, fd)
      if (!result.success) {
        const errorMsg = result.error ?? "Failed to update entry"
        // Show a specific toast for the locked-entry error
        if (errorMsg.toLowerCase().includes("locked")) {
          toast({
            title: "Entry Locked",
            description: "This entry has been approved and its financial fields cannot be modified.",
            variant: "destructive",
          })
        } else {
          throw new Error(errorMsg)
        }
        return
      }

      toast({ title: "Success", description: "Debt/loan entry updated successfully." })
      if (typeof onSuccess === "function") onSuccess()
      onClose()
    } catch (error: any) {
      console.error("Error updating debt/loan:", error)
      toast({
        title: "Error",
        description: error.message || "An error occurred while updating the entry.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto p-0 sm:rounded-lg">
        <DialogHeader className="sticky top-0 z-10 border-b bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl">Edit Debt/Loan Entry</DialogTitle>
            <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </Button>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-6 p-6">
          {/* Locked notice */}
          {isLocked && (
            <div className="flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <Lock className="h-4 w-4 shrink-0" />
              <span>Financial fields are locked after approval and cannot be modified.</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="transaction-type">Money Given/Received</Label>
              <Select
                value={transactionType}
                onValueChange={(value) => setTransactionType(value as "Given" | "Received")}
              >
                <SelectTrigger id="transaction-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Given">Given</SelectItem>
                  <SelectItem value="Received">Received</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="person">Person</Label>
              <Input
                id="person"
                name="person"
                value={formData.person}
                onChange={handleChange}
                placeholder="Enter person name"
                required
              />
            </div>
          </div>

          {/* Person Email — always editable */}
          <div className="space-y-2">
            <Label htmlFor="person_email">Person Email</Label>
            <ContactAutocomplete
              id="person_email"
              name="person_email"
              contacts={contacts}
              value={formData.person_email}
              onChange={(v) => setFormData((prev) => ({ ...prev, person_email: v }))}
              onSelectContact={(c) => { if (c.name) setFormData((prev) => ({ ...prev, person: c.name })) }}
              placeholder="Enter counterparty email"
              cacheKey="debt_loan"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                name="amount"
                type="number"
                value={formData.amount}
                onChange={handleChange}
                placeholder="Enter amount"
                required
                disabled={isLocked}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount_due">Amount Due</Label>
              <Input
                id="amount_due"
                name="amount_due"
                type="number"
                value={formData.amount_due}
                onChange={handleChange}
                placeholder="Enter amount due"
                disabled={isLocked}
                className={isLocked ? "bg-muted cursor-not-allowed" : ""}
              />
              {isLocked && (
                <p className="text-xs text-gray-500">
                  Amount Due is auto-calculated from payment logs. Use "Log Payment" below to record payments.
                </p>
              )}
            </div>
          </div>

          {/* Interest Rate and Cycle */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="interest_rate">Interest %</Label>
              <Input
                id="interest_rate"
                name="interest_rate"
                type="number"
                min={0}
                max={100}
                step="any"
                value={formData.interest_rate}
                onChange={handleChange}
                placeholder="0–100"
                disabled={isLocked}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="interest_cycle">Interest Cycle</Label>
              <Select
                value={formData.interest_cycle}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, interest_cycle: value }))}
                disabled={isLocked}
              >
                <SelectTrigger id="interest_cycle">
                  <SelectValue placeholder="Select cycle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Interest Amount — read-only, shows stored value */}
          <div className="space-y-2">
            <Label htmlFor="interest">Interest Amount</Label>
            <Input
              id="interest"
              name="interest"
              type="number"
              value={formData.interest}
              readOnly
              disabled={isLocked}
              placeholder="Calculated interest amount"
              className="bg-muted cursor-not-allowed"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="start_date">Start Date</Label>
              <Input
                id="start_date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="due_date">Due Date</Label>
              <Input
                id="due_date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                min={startDate}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, status: value as "Active" | "Completed" | "Defaulted" }))}
              >
                <SelectTrigger id="status">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Defaulted">Defaulted</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment_mode">Payment Mode</Label>
              <Select
                value={formData.payment_mode}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, payment_mode: value }))}
              >
                <SelectTrigger id="payment_mode">
                  <SelectValue placeholder="Select payment mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cash">Cash</SelectItem>
                  <SelectItem value="Online">Online</SelectItem>
                  <SelectItem value="Inhand">Inhand</SelectItem>
                  <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                  <SelectItem value="UPI">UPI</SelectItem>
                  <SelectItem value="Check">Check</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="security">Security</Label>
            <Input
              id="security"
              name="security"
              value={formData.security}
              onChange={handleChange}
              placeholder="Enter security details"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="purpose">Purpose/Description</Label>
            <Textarea
              id="purpose"
              name="purpose"
              value={formData.purpose}
              onChange={handleChange}
              placeholder="Enter purpose or description"
              className="min-h-[100px] resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label>Attachment</Label>
            {formData.attachment_url && !removeAttachment ? (
              <div className="mb-2 flex items-center justify-between border rounded-md p-2">
                <a
                  href={formData.attachment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline text-xs"
                >
                  View current attachment
                </a>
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
              <div className="border-2 border-dashed border-blue-300 rounded-md p-6 text-center">
                <div className="flex flex-col items-center justify-center">
                  <Upload className="h-10 w-10 text-muted-foreground mb-2" />
                  <p className="text-sm font-medium">Drag & Drop files here</p>
                  <p className="text-xs text-muted-foreground mt-1">Supported format : pdf, jpg, jpeg.</p>
                  <p className="text-xs text-muted-foreground mt-1">Or</p>
                  <Button
                    type="button"
                    variant="secondary"
                    className="mt-2 bg-[#0a2642] text-white hover:bg-[#0a2642]/90"
                    onClick={() => document.getElementById("file-upload-edit")?.click()}
                  >
                    Browse Files
                  </Button>
                  <input
                    id="file-upload-edit"
                    type="file"
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg"
                    onChange={handleFileChange}
                  />
                  {fileName && <p className="text-xs mt-2 text-green-600">New file selected: {fileName}</p>}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose} className="sm:w-auto">
              Cancel
            </Button>
            <Button type="submit" className="sm:w-auto" disabled={loading}>
              {loading ? "Updating..." : "Update"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
