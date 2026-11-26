"use client"

import type React from "react"

import { useState } from "react"
import { X, Upload, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { getPocketBase } from "@/lib/pocketbase/client"
import { getUser } from "@/lib/pocketbase/auth"
import type { Tables } from "@/lib/pocketbase/types"
import { toast } from "@/components/ui/use-toast"
import { isFutureDate } from "@/lib/utils/age-validation"

interface AddTransactionModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (transaction: Partial<Tables<"transactions">>, file?: File | null) => void
}

export function AddTransactionModal({ isOpen, onClose, onSave }: AddTransactionModalProps) {
  const today = new Date().toISOString().split('T')[0]
  const [transaction, setTransaction] = useState<Partial<Tables<"transactions">>>({
    name: "",
    amount: 0,
    transaction_type: "Paid",
    payment_mode: "Phone Pay",
    date: new Date().toISOString(),
    description: "",
  })
  const [date, setDate] = useState<string>(today)
  const [fileName, setFileName] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)

  const resetForm = () => {
    setTransaction({
      name: "",
      amount: 0,
      transaction_type: "Paid",
      payment_mode: "Phone Pay",
      date: new Date().toISOString(),
      description: "",
    })
    setDate(today)
    setFileName("")
    setSelectedFile(null)
  }

  const handleInputChange = (field: keyof Tables<"transactions">, value: any) => {
    setTransaction((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleDateChange = (dateString: string) => {
    setDate(dateString)
    const isoDate = new Date(dateString + 'T00:00:00').toISOString()
    handleInputChange("date", isoDate)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0]
      if (file.size > 10 * 1024 * 1024) {
        toast({ title: "File too large", description: "Maximum file size is 10 MB.", variant: "destructive" })
        e.target.value = ""
        return
      }
      setFileName(file.name)
      setSelectedFile(file)
    }
  }

  const handleSubmit = async () => {
    try {
      // Pass the file directly to the parent — it will upload as part of the PocketBase create call
      await onSave(transaction, selectedFile)
      resetForm()
    } catch (error: any) {
      console.error("Error submitting transaction:", error)
      toast({
        title: "Error",
        description: "Failed to save transaction. Please try again.",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto p-0 sm:rounded-lg">
        <DialogHeader className="sticky top-0 z-10 border-b bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl">Add New Transaction</DialogTitle>
            <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </Button>
          </div>
        </DialogHeader>

        <div className="grid gap-6 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="transaction-name">Transaction Name</Label>
              <Input
                id="transaction-name"
                value={transaction.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Netflix Subscription"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                value={transaction.amount ?? ""}
                onChange={(e) => handleInputChange("amount", e.target.value === "" ? "" : parseFloat(e.target.value))}
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="transaction-type">Transaction Type</Label>
              <Select
                value={transaction.transaction_type}
                onValueChange={(value) => handleInputChange("transaction_type", value)}
              >
                <SelectTrigger id="transaction-type">
                  <SelectValue placeholder="Select transaction type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Paid">Paid</SelectItem>
                  <SelectItem value="Received">Received</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment-mode">Payment Mode</Label>
              <Select
                value={transaction.payment_mode || ""}
                onValueChange={(value) => handleInputChange("payment_mode", value)}
              >
                <SelectTrigger id="payment-mode">
                  <SelectValue placeholder="Select payment mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cash">Cash</SelectItem>
                  <SelectItem value="Credit Card">Credit Card</SelectItem>
                  <SelectItem value="Debit Card">Debit Card</SelectItem>
                  <SelectItem value="Net Banking">Net Banking</SelectItem>
                  <SelectItem value="UPI">UPI</SelectItem>
                  <SelectItem value="Phone Pay">Phone Pay</SelectItem>
                  <SelectItem value="Google Pay">Google Pay</SelectItem>
                  <SelectItem value="PayPal">PayPal</SelectItem>
                  <SelectItem value="Check">Check</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Transaction Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => handleDateChange(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={transaction.description || ""}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Add any additional details about the transaction"
            />
          </div>

          <div className="space-y-2">
            <Label>Attachment <span className="text-xs text-gray-400 font-normal">(PDF, JPG, PNG — max 10 MB)</span></Label>
            {selectedFile ? (
              <div className="flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="h-4 w-4 text-red-500 shrink-0" />
                  <span className="text-sm text-gray-700 truncate">{fileName}</span>
                  <span className="text-xs text-gray-400 shrink-0">
                    ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="shrink-0 text-gray-400 hover:text-red-500"
                  onClick={() => { setSelectedFile(null); setFileName("") }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <label
                htmlFor="attachment"
                className="flex flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-gray-300 p-5 cursor-pointer hover:border-gray-400 transition-colors"
              >
                <Upload className="h-6 w-6 text-gray-400" />
                <span className="text-sm font-medium text-gray-600">Click to browse or drag & drop</span>
                <span className="text-xs text-gray-400">PDF, JPG, PNG — max 10 MB</span>
                <input
                  id="attachment"
                  type="file"
                  className="hidden"
                  onChange={handleFileChange}
                  accept=".pdf,.jpg,.jpeg,.png"
                />
              </label>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={uploading}>
              {uploading ? "Saving..." : "Save Transaction"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
