"use client"

import { useState, useEffect } from "react"
import { X, Calendar, FileText, CreditCard, Shield, Mail, Percent, Lock, CheckCircle2, XCircle, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { format } from "date-fns"
import type { DebtLoan } from "@/lib/pocketbase/types"
import { FileViewerModal } from "@/components/file-viewer-modal"
import { getPaymentLogs } from "@/app/actions/debts-loans"
import { toast } from "@/components/ui/use-toast"

interface DetailsDebtLoanModalProps {
  isOpen: boolean
  onClose: () => void
  debtLoan: DebtLoan
  onSuccess?: () => void
}

type PaymentLog = {
  id: string
  amount: number
  note: string | null
  status: "pending" | "confirmed" | "rejected"
  submitted_by: string
  payment_date: string | null
  created: string
}

const inr = (value: number | null | undefined) =>
  value != null ? `₹${Number(value).toLocaleString("en-IN")}` : "N/A"

const safeDate = (value: string | null | undefined) => {
  if (!value) return "N/A"
  try { return format(new Date(value), "PPP") } catch { return "N/A" }
}

const safeDateTime = (value: string | null | undefined) => {
  if (!value) return "N/A"
  try { return format(new Date(value), "d MMM yyyy, h:mm a") } catch { return "N/A" }
}

export function DetailsDebtLoanModal({ isOpen, onClose, debtLoan, onSuccess }: DetailsDebtLoanModalProps) {
  const [viewerUrl, setViewerUrl] = useState<string | null>(null)
  const [payments, setPayments] = useState<PaymentLog[]>([])
  const [loadingPayments, setLoadingPayments] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState("")
  const [paymentNote, setPaymentNote] = useState("")
  const [submittingPayment, setSubmittingPayment] = useState(false)

  // Calculate payment statistics
  const confirmedPayments = payments.filter(p => p.status === "confirmed")
  const pendingPayments = payments.filter(p => p.status === "pending")
  const totalPaid = confirmedPayments.reduce((sum, p) => sum + Number(p.amount), 0)
  const totalPending = pendingPayments.reduce((sum, p) => sum + Number(p.amount), 0)
  const originalAmount = Number(debtLoan.amount || 0)
  const currentDue = Number(debtLoan.amount_due ?? originalAmount)

  useEffect(() => {
    if (isOpen && debtLoan.is_locked) {
      setLoadingPayments(true)
      getPaymentLogs(debtLoan.id).then((result) => {
        if (result.success) setPayments(result.data as PaymentLog[])
        setLoadingPayments(false)
      })
    }
  }, [isOpen, debtLoan.id, debtLoan.is_locked])

  const handleLogPayment = async () => {
    const amt = parseFloat(paymentAmount)
    if (!amt || amt <= 0) {
      toast({ title: "Invalid amount", description: "Enter a valid payment amount.", variant: "destructive" })
      return
    }
    setSubmittingPayment(true)

    try {
      const res = await fetch("/api/debt-loan-payment/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ debtLoanId: debtLoan.id, amount: amt, note: paymentNote || null }),
      })

      let data: any = {}
      try {
        data = await res.json()
      } catch {
        toast({ title: "Error", description: `Server returned ${res.status} with no JSON body`, variant: "destructive" })
        return
      }

      if (!res.ok || data.error) {
        toast({ title: `Error (${res.status})`, description: data.error ?? "Failed to log payment", variant: "destructive" })
        return
      }

      if (data.warning) {
        toast({ title: "Payment logged — warning", description: data.warning, variant: "destructive" })
      } else {
        toast({ title: "✓ Payment logged", description: `Confirmation email sent to ${data.emailSentTo}` })
      }

      setPaymentAmount("")
      setPaymentNote("")
      const logs = await getPaymentLogs(debtLoan.id)
      if (logs.success) setPayments(logs.data as PaymentLog[])
      if (onSuccess) onSuccess()
    } catch (e: any) {
      toast({ title: "Network error", description: e.message ?? "Could not reach server", variant: "destructive" })
    } finally {
      setSubmittingPayment(false)
    }
  }

  const statusIcon = (status: string) => {
    if (status === "confirmed") return <CheckCircle2 className="h-4 w-4 text-green-600" />
    if (status === "rejected") return <XCircle className="h-4 w-4 text-red-500" />
    return <Clock className="h-4 w-4 text-yellow-500" />
  }

  const statusLabel = (status: string) => {
    if (status === "confirmed") return "Confirmed"
    if (status === "rejected") return "Rejected"
    return "Pending confirmation"
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto p-0 sm:rounded-lg">
          <DialogHeader className="sticky top-0 z-10 border-b bg-white px-6 py-4">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl">Debt/Loan Details</DialogTitle>
              <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </Button>
            </div>
          </DialogHeader>

          <div className="p-6 space-y-6">
            {/* Summary header */}
            <div className="rounded-lg bg-gray-50 p-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="text-lg font-medium">{debtLoan.person}</h3>
                  <p className="text-sm text-gray-500">{safeDate(debtLoan.start_date)}</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`rounded-full px-3 py-1 text-sm font-medium ${
                    debtLoan.transaction_type === "Given" ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800"
                  }`}>{debtLoan.transaction_type}</span>
                  <span className={`rounded-full px-3 py-1 text-sm font-medium ${
                    debtLoan.status === "Active" ? "bg-yellow-100 text-yellow-800"
                    : debtLoan.status === "Completed" ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                  }`}>{debtLoan.status}</span>
                  <div className="flex items-center gap-1">
                    <Badge variant="outline" className={`${
                      debtLoan.approval_status === "approved" ? "border-green-500 bg-green-50 text-green-700"
                      : debtLoan.approval_status === "rejected" ? "border-red-500 bg-red-50 text-red-700"
                      : "border-yellow-500 bg-yellow-50 text-yellow-700"
                    }`}>
                      {debtLoan.approval_status ?? "pending"}
                    </Badge>
                    {debtLoan.is_locked && <Lock className="h-3.5 w-3.5 text-gray-500" aria-label="Locked" />}
                  </div>
                </div>
              </div>
            </div>

            {/* Fields grid */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <Field label="Amount" value={inr(debtLoan.amount)} />
                {debtLoan.amount_due != null && (
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium text-gray-500">Amount Due</h4>
                    <p className="text-lg font-semibold text-red-600">{inr(debtLoan.amount_due)}</p>
                  </div>
                )}
                {debtLoan.interest != null && <Field label="Interest Amount" value={inr(debtLoan.interest)} />}
                {debtLoan.interest_rate != null && (
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium text-gray-500">Interest Rate</h4>
                    <div className="flex items-center">
                      <Percent className="mr-2 h-4 w-4 text-gray-400" />
                      <p>{debtLoan.interest_rate}%{debtLoan.interest_cycle ? ` / ${debtLoan.interest_cycle}` : ""}</p>
                    </div>
                  </div>
                )}
                {debtLoan.payment_mode && (
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium text-gray-500">Payment Mode</h4>
                    <div className="flex items-center">
                      <CreditCard className="mr-2 h-4 w-4 text-gray-400" />
                      <p>{debtLoan.payment_mode}</p>
                    </div>
                  </div>
                )}
                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-gray-500">Start Date</h4>
                  <div className="flex items-center">
                    <Calendar className="mr-2 h-4 w-4 text-gray-400" />
                    <p>{safeDate(debtLoan.start_date)}</p>
                  </div>
                </div>
                {debtLoan.due_date && (
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium text-gray-500">Due Date</h4>
                    <div className="flex items-center">
                      <Calendar className="mr-2 h-4 w-4 text-gray-400" />
                      <p>{safeDate(debtLoan.due_date)}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {debtLoan.person_email && (
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium text-gray-500">Person Email</h4>
                    <div className="flex items-center">
                      <Mail className="mr-2 h-4 w-4 text-gray-400" />
                      <p className="break-all text-sm">{debtLoan.person_email}</p>
                    </div>
                  </div>
                )}
                {debtLoan.security && (
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium text-gray-500">Security</h4>
                    <div className="flex items-center">
                      <Shield className="mr-2 h-4 w-4 text-gray-400" />
                      <p>{debtLoan.security}</p>
                    </div>
                  </div>
                )}
                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-gray-500">Purpose / Description</h4>
                  <p className="rounded-md bg-gray-50 p-3 text-sm">{debtLoan.purpose || "No description provided"}</p>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-gray-500">Attachment</h4>
                  {debtLoan.attachment_url ? (
                    <div className="flex items-center justify-between rounded-md border p-3">
                      <div className="flex items-center">
                        <FileText className="mr-2 h-4 w-4 text-blue-500" />
                        <span className="text-sm">Attachment</span>
                      </div>
                      <Button variant="outline" size="sm" className="text-blue-600" onClick={() => setViewerUrl(debtLoan.attachment_url!)}>
                        View
                      </Button>
                    </div>
                  ) : (
                    <p className="rounded-md bg-gray-50 p-3 text-sm text-gray-400">No attachment</p>
                  )}
                </div>
              </div>
            </div>

            {/* ── Payment Log Section (only when approved & locked) ── */}
            {debtLoan.is_locked && (
              <div className="border-t pt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-gray-800">Payment Log</h3>
                  {payments.length > 0 && (
                    <div className="text-sm text-gray-500">
                      {payments.length} payment{payments.length !== 1 ? 's' : ''} logged
                    </div>
                  )}
                </div>

                {/* Payment Summary Statistics */}
                {payments.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="rounded-lg border bg-gray-50 p-3">
                      <p className="text-xs text-gray-500 mb-1">Original Amount</p>
                      <p className="text-lg font-semibold text-gray-800">{inr(originalAmount)}</p>
                    </div>
                    <div className="rounded-lg border bg-green-50 p-3">
                      <p className="text-xs text-green-600 mb-1">Total Paid</p>
                      <p className="text-lg font-semibold text-green-700">{inr(totalPaid)}</p>
                      <p className="text-xs text-green-600">{confirmedPayments.length} confirmed</p>
                    </div>
                    <div className="rounded-lg border bg-yellow-50 p-3">
                      <p className="text-xs text-yellow-600 mb-1">Pending</p>
                      <p className="text-lg font-semibold text-yellow-700">{inr(totalPending)}</p>
                      <p className="text-xs text-yellow-600">{pendingPayments.length} awaiting</p>
                    </div>
                    <div className="rounded-lg border bg-red-50 p-3">
                      <p className="text-xs text-red-600 mb-1">Amount Due</p>
                      <p className="text-lg font-semibold text-red-700">{inr(currentDue)}</p>
                      <p className="text-xs text-red-600">
                        {currentDue <= 0 ? 'Fully paid' : `${Math.round((totalPaid / originalAmount) * 100)}% paid`}
                      </p>
                    </div>
                  </div>
                )}

                {/* Log a new payment */}
                <div className="rounded-lg border border-dashed border-gray-300 p-4 space-y-3 bg-gray-50">
                  <p className="text-sm font-medium text-gray-700">Log a Payment</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label htmlFor="payment-amount" className="text-xs">Amount Paid <span className="text-red-500">*</span></Label>
                      <Input
                        id="payment-amount"
                        type="number"
                        placeholder="e.g. 1000"
                        min={1}
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        className="h-9 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="payment-note" className="text-xs">Note (optional)</Label>
                      <Input
                        id="payment-note"
                        placeholder="e.g. May instalment"
                        value={paymentNote}
                        onChange={(e) => setPaymentNote(e.target.value)}
                        className="h-9 text-sm"
                      />
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={handleLogPayment}
                    disabled={submittingPayment || !paymentAmount}
                    className="bg-[#0a2642] hover:bg-[#0a2642]/90 text-white"
                  >
                    {submittingPayment ? "Sending…" : "Submit Payment for Confirmation"}
                  </Button>
                  <p className="text-xs text-gray-400">
                    The lender will receive an email to confirm receipt. Amount Due updates automatically on confirmation.
                  </p>
                </div>

                {/* Payment history */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Payment History</h4>
                  {loadingPayments ? (
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400" />
                      Loading payment history…
                    </div>
                  ) : payments.length === 0 ? (
                    <p className="text-sm text-gray-400">No payments logged yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {payments.map((p) => (
                        <div key={p.id} className="flex items-start justify-between rounded-lg border bg-white p-3 gap-3">
                          <div className="flex items-start gap-2">
                            {statusIcon(p.status)}
                            <div>
                              <p className="text-sm font-semibold text-gray-800">
                                ₹{Number(p.amount).toLocaleString("en-IN")}
                                {p.note && <span className="ml-2 font-normal text-gray-500">— {p.note}</span>}
                              </p>
                              <p className="text-xs text-gray-400">
                                by {p.submitted_by} · paid {p.payment_date ? safeDateTime(p.payment_date) : safeDateTime(p.created)}
                              </p>
                            </div>
                          </div>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${
                            p.status === "confirmed" ? "bg-green-100 text-green-700"
                            : p.status === "rejected" ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                          }`}>
                            {statusLabel(p.status)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {viewerUrl && (
        <FileViewerModal url={viewerUrl} title="Attachment" onClose={() => setViewerUrl(null)} />
      )}
    </>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <h4 className="text-sm font-medium text-gray-500">{label}</h4>
      <p className="text-sm font-medium text-gray-800">{value}</p>
    </div>
  )
}
