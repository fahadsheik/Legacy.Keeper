"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createDebtLoan } from "@/app/actions/debts-loans"
import { getUserContacts } from "@/app/actions/contacts"
import type { Contact } from "@/app/actions/contacts"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, X } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { calculateInterestAmount, type InterestCycle } from "@/lib/interest-calculator"
import { ContactAutocomplete } from "@/components/ui/contact-autocomplete"

interface AddDebtLoanModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
  defaultType?: "Given" | "Received"
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function AddDebtLoanModal({ isOpen, onClose, onSuccess, defaultType = "Given" }: AddDebtLoanModalProps) {
  const [loading, setLoading] = useState(false)
  const [transactionType, setTransactionType] = useState<"Given" | "Received">(defaultType)
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [dueDate, setDueDate] = useState<string>('')
  const [fileName, setFileName] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  // New fields
  const [personEmail, setPersonEmail] = useState("")
  const [emailError, setEmailError] = useState("")
  const [interestRate, setInterestRate] = useState("")
  const [interestCycle, setInterestCycle] = useState<InterestCycle | "">("")
  const [amount, setAmount] = useState("")

  // Computed interest amount (real-time)
  const [interestAmount, setInterestAmount] = useState<number | null>(null)
  const [personName, setPersonName] = useState("")
  const [contacts, setContacts] = useState<Contact[]>([])

  // Load contacts once when modal opens
  useEffect(() => {
    if (isOpen) {
      getUserContacts().then((res) => {
        if (res.success) setContacts(res.contacts)
      })
    }
  }, [isOpen])

  useEffect(() => {
    const rate = parseFloat(interestRate)
    const principal = parseFloat(amount)

    if (
      interestCycle &&
      !isNaN(rate) &&
      rate >= 0 &&
      rate <= 100 &&
      !isNaN(principal) &&
      principal > 0
    ) {
      const startDateObj = new Date(startDate + 'T00:00:00')
      const calculated = calculateInterestAmount(principal, rate, interestCycle as InterestCycle, startDateObj)
      setInterestAmount(calculated)
    } else {
      setInterestAmount(null)
    }
  }, [interestRate, interestCycle, startDate, amount])

  const validateEmail = (value: string): boolean => {
    if (!value) {
      setEmailError("Person Email is required.")
      return false
    }
    if (!EMAIL_REGEX.test(value)) {
      setEmailError("Please enter a valid email address.")
      return false
    }
    setEmailError("")
    return true
  }

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setPersonEmail(value)
    if (emailError) validateEmail(value)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0]
      setFileName(file.name)
      setSelectedFile(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    // Validate email before submitting
    if (!validateEmail(personEmail)) {
      return
    }

    setLoading(true)

    try {
      const formData = new FormData(e.currentTarget)
      // Inject values not captured by native form fields
      formData.set("transaction_type", transactionType)
      formData.set("start_date", startDate)
      if (dueDate) formData.set("due_date", dueDate)
      if (selectedFile) formData.set("attachment", selectedFile)

      // New fields
      formData.set("person_email", personEmail)
      if (interestRate !== "") {
        formData.set("interest_rate", interestRate)
      }
      if (interestCycle) {
        formData.set("interest_cycle", interestCycle)
      }

      const result = await createDebtLoan(formData)

      if (!result.success) throw new Error(result.error ?? "Failed to add entry")

      toast({ title: "Success", description: "Debt/loan entry added successfully." })
      if (typeof onSuccess === "function") onSuccess()
      onClose()
    } catch (error: any) {
      console.error("Error adding debt/loan:", error)
      toast({
        title: "Error",
        description: error.message || "An error occurred while adding the entry.",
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
            <DialogTitle className="text-xl">Add New Debts and Loans</DialogTitle>
            <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </Button>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-6 p-6">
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
                placeholder="Enter person name"
                required
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
              />
            </div>
          </div>

          {/* Person Email */}
          <div className="space-y-2">
            <Label htmlFor="person_email">
              Person Email <span className="text-red-500">*</span>
            </Label>
            <ContactAutocomplete
              id="person_email"
              name="person_email"
              contacts={contacts}
              value={personEmail}
              onChange={setPersonEmail}
              onSelectContact={(c) => { if (c.name) setPersonName(c.name) }}
              placeholder="Enter person's email address"
              cacheKey="debt_loan"
              required
            />
            {emailError && (
              <p id="person_email_error" className="text-sm text-red-500" role="alert">
                {emailError}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                name="amount"
                type="number"
                placeholder="Enter amount"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount_due">Amount Due</Label>
              <Input id="amount_due" name="amount_due" type="number" placeholder="Enter amount due" />
            </div>
          </div>

          {/* Interest fields */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="interest_rate">Interest %</Label>
              <Input
                id="interest_rate"
                name="interest_rate"
                type="number"
                placeholder="e.g. 12.5"
                min={0}
                max={100}
                step="any"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="interest_cycle">Interest Cycle</Label>
              <Select
                value={interestCycle}
                onValueChange={(value) => setInterestCycle(value as InterestCycle | "")}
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

          {/* Read-only Interest Amount display */}
          {interestAmount !== null && (
            <div className="space-y-2">
              <Label htmlFor="interest_amount_display">Interest Amount</Label>
              <Input
                id="interest_amount_display"
                type="text"
                readOnly
                value={interestAmount.toFixed(2)}
                className="bg-muted cursor-default"
                aria-label="Calculated interest amount (read-only)"
              />
            </div>
          )}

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
              <Select defaultValue="Active" name="status">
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
              <Select defaultValue="Online" name="payment_mode">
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
            <Input id="security" name="security" placeholder="Enter security details" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="purpose">Purpose/Description</Label>
            <Textarea
              id="purpose"
              name="purpose"
              placeholder="Enter purpose or description"
              className="min-h-[100px] resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label>Attachment</Label>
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
                  onClick={() => document.getElementById("file-upload")?.click()}
                >
                  Browse Files
                </Button>
                <input
                  id="file-upload"
                  type="file"
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg"
                  onChange={handleFileChange}
                />
                {fileName && <p className="text-xs mt-2 text-green-600">File selected: {fileName}</p>}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose} className="sm:w-auto">
              Cancel
            </Button>
            <Button type="submit" className="sm:w-auto" disabled={loading}>
              {loading ? "Submitting..." : "Submit"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
