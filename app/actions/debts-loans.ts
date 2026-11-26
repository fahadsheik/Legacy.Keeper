"use server"

import crypto from "crypto"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { revalidatePath } from "next/cache"
import { calculateInterestAmount, type InterestCycle } from "@/lib/interest-calculator"
import { sendMail } from "@/lib/mailer"
import { debtLoanNotificationEmail, paymentConfirmationEmail, debtLoanStatusEmail } from "@/lib/email-templates"
import { notifyNomineesAboutFinanceUpdate } from "./nominee-notifications"
import { getUserByEmail, createInternalNotification } from "./internal-notifications"

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function sendDebtLoanNotificationEmail({
  personEmail,
  creatorName,
  transactionType,
  amount,
  startDate,
  purpose,
  interestAmount,
  approvalToken,
}: {
  personEmail: string
  creatorName: string
  transactionType: string
  amount: number
  startDate: string
  purpose?: string | null
  interestAmount?: number | null
  approvalToken: string
}) {
  console.log("[DEBUG] sendDebtLoanNotificationEmail called with:", {
    personEmail,
    creatorName,
    transactionType,
    amount,
    approvalToken,
  })
  
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "")
  const approveUrl = `${appUrl}/debt-loan-approval?token=${approvalToken}&action=approve`
  const rejectUrl = `${appUrl}/debt-loan-approval?token=${approvalToken}&action=reject`

  const { subject, html } = debtLoanNotificationEmail({
    creatorName,
    transactionType,
    amount,
    startDate,
    purpose,
    interestAmount,
    approveUrl,
    rejectUrl,
  })

  console.log("[DEBUG] Calling sendMail with:", { to: personEmail, subject })
  
  try {
    const result = await sendMail({ to: personEmail, subject, html })
    console.log("[DEBUG] Email sent successfully:", result)
    return result
  } catch (error) {
    console.error("[ERROR] Failed to send email:", error)
    throw error
  }
}

// Upload a file to user_files collection and return the public URL
async function uploadAttachment(file: File): Promise<string> {
  const pb = await getAuthenticatedPocketBase()
  const user = await getUserFromCookie()
  if (!user) throw new Error("Not authenticated")

  const fd = new FormData()
  fd.append("user_id", user.id)
  fd.append("file", file, file.name)

  const record = await pb.collection("user_files").create(fd)
  const rawFile = record.file
  const filename = Array.isArray(rawFile) ? rawFile[0] : rawFile
  if (!filename) throw new Error("File upload failed — no filename returned")

  const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090").replace(/\/$/, "")
  return `${pbUrl}/api/files/${record.collectionId}/${record.id}/${encodeURIComponent(filename)}`
}

export async function createDebtLoan(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "User not authenticated", success: false }

    // Validate person_email (required)
    const personEmail = (formData.get("person_email") as string) ?? ""
    if (!personEmail || !EMAIL_REGEX.test(personEmail)) {
      return { error: "A valid person email is required.", success: false }
    }

    // Upload file first if present
    let attachmentUrl: string | null = null
    const file = formData.get("attachment") as File
    if (file && file.size > 0) {
      attachmentUrl = await uploadAttachment(file)
    }

    // Interest fields — store null if either is blank
    const interestRateRaw = formData.get("interest_rate") as string
    const interestCycleRaw = formData.get("interest_cycle") as string
    const hasInterest = interestRateRaw !== "" && interestRateRaw != null && interestCycleRaw !== "" && interestCycleRaw != null

    let interestRate: number | null = null
    let interestCycle: InterestCycle | null = null
    let interestAmount: number | null = null

    if (hasInterest) {
      interestRate = Number.parseFloat(interestRateRaw)
      interestCycle = interestCycleRaw as InterestCycle
      const startDateRaw = formData.get("start_date") as string
      const startDate = new Date(startDateRaw)
      interestAmount = calculateInterestAmount(
        Number.parseFloat(formData.get("amount") as string),
        interestRate,
        interestCycle,
        startDate
      )
    }

    // Generate approval token
    const approvalToken = crypto.randomBytes(32).toString("hex")

    const startDateIso = new Date(formData.get("start_date") as string).toISOString()
    const purpose = (formData.get("purpose") as string) || null
    const transactionType = formData.get("transaction_type") as string
    const amount = Number.parseFloat(formData.get("amount") as string)

    const record = await pb.collection("debts_loans").create({
      user_id: user.id,
      person: formData.get("person") as string,
      person_email: personEmail,
      amount,
      interest: interestAmount,
      interest_rate: interestRate,
      interest_cycle: interestCycle,
      amount_due: formData.get("amount_due") ? Number.parseFloat(formData.get("amount_due") as string) : null,
      start_date: startDateIso,
      due_date: formData.get("due_date") ? new Date(formData.get("due_date") as string).toISOString() : null,
      payment_mode: (formData.get("payment_mode") as string) || null,
      security: (formData.get("security") as string) || null,
      purpose,
      transaction_type: transactionType,
      status: (formData.get("status") as string) || "Active",
      attachment_url: attachmentUrl,
      approval_token: approvalToken,
      approval_status: "pending",
      is_locked: false,
    })

    // Task 4.2: Send notification to counterparty
    // Check if person_email belongs to an existing internal user
    const { exists: isInternalUser, userId: counterpartyUserId } = await getUserByEmail(personEmail)
    const creatorName = (user as any).name ?? (user as any).email ?? "Someone"
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "")
    
    console.log("[DEBUG] Sending debt/loan notification:", {
      personEmail,
      isInternalUser,
      counterpartyUserId,
      creatorName,
      transactionType,
      amount,
    })
    
    if (isInternalUser && counterpartyUserId) {
      // Create internal notification for existing user
      const approveUrl = `${appUrl}/debt-loan-approval?token=${approvalToken}&action=approve`
      const rejectUrl = `${appUrl}/debt-loan-approval?token=${approvalToken}&action=reject`
      
      await createInternalNotification({
        userId: counterpartyUserId,
        title: `Debt/Loan ${transactionType === "Given" ? "Received" : "Given"} - Approval Required`,
        message: `${creatorName} has recorded that they ${transactionType === "Given" ? "gave you" : "received from you"} ₹${amount.toLocaleString("en-IN")}. Please review and approve or decline this entry.`,
        type: "access_request",
        data: {
          type: "debt_loan_approval",
          debtLoanId: record.id,
          approvalToken,
          approveUrl,
          rejectUrl,
          amount,
          transactionType,
          creatorName,
          startDate: startDateIso,
          purpose,
          interestAmount,
        },
      }).catch((err) => {
        console.error("Failed to create internal notification:", err)
      })
      
      // Also send email to internal user
      console.log("[DEBUG] Sending email to internal user:", personEmail)
      await sendDebtLoanNotificationEmail({
        personEmail,
        creatorName,
        transactionType,
        amount,
        startDate: startDateIso,
        purpose,
        interestAmount,
        approvalToken,
      }).catch((err) => {
        console.error("Failed to send debt/loan notification email to internal user:", err)
      })
    } else {
      // Send email to external user
      console.log("[DEBUG] Sending email to external user:", personEmail)
      await sendDebtLoanNotificationEmail({
        personEmail,
        creatorName,
        transactionType,
        amount,
        startDate: startDateIso,
        purpose,
        interestAmount,
        approvalToken,
      }).catch((err) => {
        console.error("Failed to send debt/loan notification email to external user:", err)
      })
    }

    // Send confirmation to creator that entry was recorded
    const creatorEmail = (user as any).email
    if (creatorEmail) {
      const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "")
      const { subject, html } = debtLoanStatusEmail({
        recipientName: creatorName,
        action: "created",
        person: formData.get("person") as string,
        transactionType,
        amount,
        approvalStatus: "pending",
        dashboardUrl: `${appUrl}/dashboard/debts-loans`,
      })
      sendMail({ to: creatorEmail, subject, html }).catch((err) => {
        console.error("Failed to send creator confirmation email:", err)
      })
    }
    
    // Notify nominees with immediate access
    const person = formData.get("person") as string
    await notifyNomineesAboutFinanceUpdate({
      userId: user.id,
      itemTitle: `${transactionType} with ${person}`,
      itemType: "debt/loan",
      action: "added",
      category: "Finance",
      dashboardPath: "/dashboard/debts-loans",
    })

    revalidatePath("/dashboard/debts-loans")
    return { success: true, data: record }
  } catch (e: any) {
    console.error("Error in createDebtLoan:", e)
    return { error: e.message ?? "Failed to create debt/loan", success: false }
  }
}

export async function updateDebtLoan(id: string, formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "User not authenticated", success: false }

    // Fetch existing record to check is_locked before writing
    const existing = await pb.collection("debts_loans").getOne(id)

    if (existing.is_locked) {
      // Check if any locked fields are being changed
      const amountRaw = formData.get("amount") as string
      const interestRateRaw = formData.get("interest_rate") as string
      const interestCycleRaw = formData.get("interest_cycle") as string
      const interestRaw = formData.get("interest") as string

      const touchesLockedField =
        (amountRaw !== "" && amountRaw != null) ||
        (interestRateRaw !== "" && interestRateRaw != null) ||
        (interestCycleRaw !== "" && interestCycleRaw != null) ||
        interestRaw != null

      if (touchesLockedField) {
        return {
          success: false,
          error: "This entry is locked after approval and cannot be modified.",
        }
      }
    }

    // Upload new file if present
    let attachmentUrl: string | null | undefined = undefined // undefined = don't change
    const file = formData.get("attachment") as File
    if (file && file.size > 0) {
      attachmentUrl = await uploadAttachment(file)
    } else if (formData.get("removeAttachment")) {
      attachmentUrl = null
    }

    const updateData: Record<string, unknown> = {
      person: formData.get("person") as string,
      person_email: (formData.get("person_email") as string) || null,
      amount: Number.parseFloat(formData.get("amount") as string),
      interest_rate: formData.get("interest_rate") ? Number.parseFloat(formData.get("interest_rate") as string) : null,
      interest_cycle: (formData.get("interest_cycle") as string) || null,
      interest: formData.get("interest") ? Number.parseFloat(formData.get("interest") as string) : null,
      amount_due: formData.get("amount_due") ? Number.parseFloat(formData.get("amount_due") as string) : null,
      start_date: new Date(formData.get("start_date") as string).toISOString(),
      due_date: formData.get("due_date") ? new Date(formData.get("due_date") as string).toISOString() : null,
      payment_mode: (formData.get("payment_mode") as string) || null,
      security: (formData.get("security") as string) || null,
      purpose: (formData.get("purpose") as string) || null,
      transaction_type: formData.get("transaction_type") as string,
      status: (formData.get("status") as string) || "Active",
    }

    // Only include attachment_url in the update if it changed
    if (attachmentUrl !== undefined) {
      updateData.attachment_url = attachmentUrl
    }

    const record = await pb.collection("debts_loans").update(id, updateData)

    // Notify creator that entry was updated
    const creatorEmail = (user as any).email
    if (creatorEmail) {
      const creatorName = (user as any).name ?? creatorEmail
      const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "")
      const { subject, html } = debtLoanStatusEmail({
        recipientName: creatorName,
        action: "updated",
        person: updateData.person as string,
        transactionType: updateData.transaction_type as string,
        amount: updateData.amount as number,
        approvalStatus: existing.approval_status ?? "pending",
        dashboardUrl: `${appUrl}/dashboard/debts-loans`,
      })
      sendMail({ to: creatorEmail, subject, html }).catch((err) => {
        console.error("Failed to send update notification email:", err)
      })
    }
    
    // Notify nominees with immediate access
    await notifyNomineesAboutFinanceUpdate({
      userId: user.id,
      itemTitle: `${updateData.transaction_type} with ${updateData.person}`,
      itemType: "debt/loan",
      action: "updated",
      category: "Finance",
      dashboardPath: "/dashboard/debts-loans",
    })

    revalidatePath("/dashboard/debts-loans")
    return { success: true, data: record }
  } catch (e: any) {
    console.error("Error in updateDebtLoan:", e)
    return { error: e.message ?? "Failed to update debt/loan", success: false }
  }
}

export async function deleteDebtLoan(id: string, reason?: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "User not authenticated", success: false }

    if (!reason || reason.trim().length < 5) {
      return { error: "A reason for deletion is required (minimum 5 characters).", success: false }
    }

    // Log the deletion reason to audit_logs if the collection exists
    try {
      await pb.collection("audit_logs").create({
        user_id: user.id,
        action: "delete_debt_loan",
        record_id: id,
        reason: reason.trim(),
      })
    } catch {
      // audit_logs is non-critical
    }

    await pb.collection("debts_loans").delete(id)
    revalidatePath("/dashboard/debts-loans")
    return { success: true }
  } catch (e: any) {
    console.error("Error in deleteDebtLoan:", e)
    return { error: e.message ?? "Failed to delete debt/loan", success: false }
  }
}

export async function getDebtsLoans(userId: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const records = await pb
      .collection("debts_loans")
      .getFullList({ filter: `user_id = "${userId}"`, sort: "-created" })
    return { success: true, data: records }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to fetch debts/loans" }
  }
}

export async function addDebtLoan(formData: FormData) {
  return createDebtLoan(formData)
}

export async function getDebtLoanById(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const record = await pb.collection("debts_loans").getOne(id)
    return { success: true, data: record }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Debt/loan not found" }
  }
}

/** Fetch a debt/loan entry by its approval token — no auth required. */
export async function getDebtLoanByToken(token: string): Promise<
  | { success: true; data: { id: string; person: string; person_email: string; amount: number; interest: number | null; transaction_type: string; start_date: string; purpose: string | null; approval_status: string } }
  | { success: false; error: string }
> {
  try {
    const pb = await getAuthenticatedPocketBase()
    const record = await pb.collection("debts_loans").getFirstListItem(`approval_token = "${token}"`)
    return {
      success: true,
      data: {
        id: record.id,
        person: record.person,
        person_email: record.person_email,
        amount: record.amount,
        interest: record.interest ?? null,
        transaction_type: record.transaction_type,
        start_date: record.start_date,
        purpose: record.purpose ?? null,
        approval_status: record.approval_status,
      },
    }
  } catch (e: any) {
    return { success: false, error: e?.status === 404 ? "invalid_token" : (e.message ?? "Not found") }
  }
}

export async function processDebtLoanApproval(
  token: string,
  action: "approve" | "reject"
): Promise<
  | { success: true; person: string; amount: number; approvalStatus: "approved" | "rejected" }
  | { success: false; error: "invalid_token" | "already_responded" | "unknown"; message: string }
> {
  try {
    // Use admin client — this page is public and has no user session
    const pb = await getAuthenticatedPocketBase()

    let record: any
    try {
      record = await pb.collection("debts_loans").getFirstListItem(`approval_token = "${token}"`)
    } catch (e: any) {
      if (e?.status === 404) {
        return { success: false, error: "invalid_token", message: "This link is invalid or has already been used." }
      }
      throw e
    }

    // Guard: already responded
    if (record.approval_status === "approved" || record.approval_status === "rejected") {
      return {
        success: false,
        error: "already_responded",
        message: "This entry has already been responded to.",
      }
    }

    // Apply the action
    const updateData =
      action === "approve"
        ? { approval_status: "approved", is_locked: true }
        : { approval_status: "rejected", is_locked: false }

    const updatedRecord = await pb.collection("debts_loans").update(record.id, updateData)

    return {
      success: true,
      person: updatedRecord.person,
      amount: updatedRecord.amount,
      approvalStatus: updatedRecord.approval_status as "approved" | "rejected",
    }
  } catch (e: any) {
    console.error("Error in processDebtLoanApproval:", e)
    return { success: false, error: "unknown", message: e.message ?? "An unexpected error occurred." }
  }
}

// ─── Payment Log Actions ──────────────────────────────────────────────────────

/** Log a payment against a debt/loan entry. Sends confirmation email to the lender. */
export async function logPayment(debtLoanId: string, amount: number, note: string | null) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "User not authenticated", success: false }

    if (!amount || amount <= 0) return { error: "Payment amount must be greater than 0.", success: false }

    // Fetch the parent entry
    const entry = await pb.collection("debts_loans").getOne(debtLoanId)

    // Allow payment logging if: entry is approved (is_locked=true) OR it's a legacy entry with no approval token
    const isApproved = entry.is_locked === true || entry.approval_status === "approved"
    const isLegacy = !entry.approval_token
    if (!isApproved && !isLegacy) {
      return { error: "Payments can only be logged after the entry has been approved by the counterparty.", success: false }
    }

    const confirmToken = crypto.randomBytes(32).toString("hex")
    const currentDue = entry.amount_due ?? entry.amount
    const remainingDue = Math.max(0, currentDue - amount)
    const payerName = (user as any).name ?? (user as any).email ?? "Someone"

    // Create the payment record with status "pending"
    const payment = await pb.collection("debt_loan_payments").create({
      debt_loan_id: debtLoanId,
      amount,
      note: note || null,
      status: "pending",
      confirm_token: confirmToken,
      submitted_by: payerName,
      payment_date: new Date().toISOString(),
    })

    // Also create a loan_transaction record (pending confirmation)
    try {
      await pb.collection("loan_transactions").create({
        debt_loan_id: debtLoanId,
        amount_paid: amount,
        payment_date: new Date().toISOString(),
        note: note || null,
        status: "pending",
        confirm_token: confirmToken,
        submitted_by: payerName,
      })
    } catch (e) {
      console.error("Failed to create loan_transaction record:", e)
      // non-critical
    }

    // Fetch creator email
    let creatorEmail: string | null = null
    try {
      const creatorRecord = await pb.collection("users").getOne(entry.user_id)
      creatorEmail = creatorRecord.email
    } catch (e) {
      console.error("Failed to fetch creator record:", e)
    }

    // Determine who should receive the confirmation email
    // The person who did NOT log the payment should confirm they received it
    // Whoever logs the payment is claiming they paid, so the OTHER person confirms receipt
    let recipientEmail: string | null = null
    let recipientName: string = "the other party"
    
    // Check if current user is the creator or the counterparty
    const isCreator = user.id === entry.user_id
    
    if (isCreator) {
      // Creator logged the payment, send confirmation to counterparty
      recipientEmail = entry.person_email
      recipientName = entry.person || "the counterparty"
    } else {
      // Counterparty logged the payment, send confirmation to creator
      recipientEmail = creatorEmail
      try {
        const creatorRecord = await pb.collection("users").getOne(entry.user_id)
        recipientName = creatorRecord.name || creatorRecord.email || "the creator"
      } catch (e) {
        console.error("Failed to fetch creator name:", e)
      }
    }

    if (!recipientEmail) {
      return { success: true, data: payment, warning: "Payment logged but confirmation email could not be sent — recipient email not found." }
    }

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "")
    const confirmUrl = `${appUrl}/api/debt-loan-payment/confirm?token=${confirmToken}&action=confirm`
    const rejectUrl = `${appUrl}/api/debt-loan-payment/reject?token=${confirmToken}`

    const { subject, html } = paymentConfirmationEmail({
      payerName,
      amount,
      note,
      originalAmount: entry.amount,
      remainingDue,
      confirmUrl,
      rejectUrl,
    })

    // Await the email — surface errors instead of silently swallowing them
    try {
      await sendMail({ to: recipientEmail, subject, html })
    } catch (emailErr: any) {
      console.error("Payment confirmation email failed:", emailErr)
      return { success: true, data: payment, warning: `Payment logged but email failed: ${emailErr.message}` }
    }

    revalidatePath("/dashboard/debts-loans")
    return { success: true, data: payment }
  } catch (e: any) {
    console.error("Error in logPayment:", e)
    return { error: e.message ?? "Failed to log payment", success: false }
  }
}

/** Fetch all payment logs for a debt/loan entry. */
export async function getPaymentLogs(debtLoanId: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const records = await pb.collection("debt_loan_payments").getFullList({
      filter: `debt_loan_id = "${debtLoanId}"`,
      sort: "-created",
    })
    return { success: true, data: records }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to fetch payment logs" }
  }
}
