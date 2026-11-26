const baseStyle = `
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #f4f4f5;
  margin: 0;
  padding: 0;
`

const cardStyle = `
  max-width: 600px;
  margin: 40px auto;
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 24px rgba(0,0,0,0.08);
`

const headerStyle = `
  background: linear-gradient(135deg, #1e1b4b 0%, #4f46e5 100%);
  padding: 40px 40px 32px;
  text-align: center;
`

const bodyStyle = `
  padding: 40px;
`

const buttonStyle = `
  display: inline-block;
  padding: 14px 32px;
  background: #4f46e5;
  color: #ffffff !important;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  font-size: 15px;
  letter-spacing: 0.3px;
`

const footerStyle = `
  background: #f9fafb;
  border-top: 1px solid #e5e7eb;
  padding: 24px 40px;
  text-align: center;
`

function approvalBadge(approvalType: string) {
  const map: Record<string, { label: string; color: string; bg: string }> = {
    "Group Request": { label: "Group Request", color: "#92400e", bg: "#fef3c7" },
    "Individual Request": { label: "Individual Request", color: "#1e40af", bg: "#dbeafe" },
    "Without Request": { label: "Direct Appointment", color: "#065f46", bg: "#d1fae5" },
  }
  const style = map[approvalType] ?? { label: approvalType, color: "#374151", bg: "#f3f4f6" }
  return `<span style="display:inline-block;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:600;color:${style.color};background:${style.bg};">${style.label}</span>`
}

export function nomineeInviteEmail({
  nomineeName,
  inviterName,
  invitationUrl,
  approvalType,
}: {
  nomineeName: string
  inviterName: string
  invitationUrl: string
  approvalType?: string
}) {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="${baseStyle}">
  <div style="${cardStyle}">
    <div style="${headerStyle}">
      <div style="font-size:32px;margin-bottom:12px;">🔐</div>
      <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Legacy Keeper</h1>
      <p style="color:#c7d2fe;margin:8px 0 0;font-size:14px;">Secure Digital Legacy Management</p>
    </div>

    <div style="${bodyStyle}">
      <p style="color:#6b7280;font-size:14px;margin:0 0 8px;">You've been selected</p>
      <h2 style="color:#111827;font-size:22px;margin:0 0 24px;">Hi ${nomineeName}, you're invited as a Nominee</h2>

      <div style="background:#f9fafb;border-left:4px solid #4f46e5;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0;color:#374151;font-size:15px;">
          <strong style="color:#111827;">${inviterName}</strong> has selected you as their nominee on Legacy Keeper.
          ${approvalType ? `<br/><span style="font-size:13px;color:#6b7280;">Approval type: </span>${approvalBadge(approvalType)}` : ""}
        </p>
      </div>

      <p style="color:#374151;font-size:15px;line-height:1.6;">
        As a nominee, you'll be entrusted with access to important personal, financial, and legal information
        in the event it's needed. This is a role of trust and responsibility.
      </p>

      <h3 style="color:#111827;font-size:16px;margin:24px 0 12px;">What happens next?</h3>
      <ul style="color:#374151;font-size:14px;line-height:2;padding-left:20px;margin:0 0 32px;">
        <li>Review the invitation details</li>
        <li>Accept or decline the nomination</li>
        <li>If accepted, create your Legacy Keeper account to get started</li>
      </ul>

      <div style="text-align:center;margin:32px 0;">
        <a href="${invitationUrl}" style="${buttonStyle}">Review Invitation</a>
      </div>

      <p style="color:#9ca3af;font-size:13px;text-align:center;margin:0;">
        Or copy this link: <a href="${invitationUrl}" style="color:#4f46e5;">${invitationUrl}</a>
      </p>
    </div>

    <div style="${footerStyle}">
      <p style="color:#9ca3af;font-size:12px;margin:0 0 4px;">Legacy Keeper · Secure Digital Legacy Management</p>
      <p style="color:#d1d5db;font-size:11px;margin:0;">If you weren't expecting this email, you can safely ignore it.</p>
    </div>
  </div>
</body>
</html>`
}

export function trusteeInviteEmail({
  trusteeName,
  inviterName,
  invitationUrl,
  approvalType,
}: {
  trusteeName: string
  inviterName: string
  invitationUrl: string
  approvalType: string
}) {
  const approvalDescriptions: Record<string, string> = {
    "Group Request": "This invitation requires approval from a group of trustees before it takes effect.",
    "Individual Request": "This is an individual invitation that you can accept or decline on your own.",
    "Without Request": `${inviterName} has directly appointed you as their trustee without requiring a formal request.`,
  }

  const description = approvalDescriptions[approvalType] ?? "You have been invited to be a trustee."

  return `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="${baseStyle}">
  <div style="${cardStyle}">
    <div style="${headerStyle}">
      <div style="font-size:32px;margin-bottom:12px;">🛡️</div>
      <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Legacy Keeper</h1>
      <p style="color:#c7d2fe;margin:8px 0 0;font-size:14px;">Secure Digital Legacy Management</p>
    </div>

    <div style="${bodyStyle}">
      <p style="color:#6b7280;font-size:14px;margin:0 0 8px;">A trusted role awaits you</p>
      <h2 style="color:#111827;font-size:22px;margin:0 0 24px;">Hi ${trusteeName}, you've been invited as a Trustee</h2>

      <div style="background:#f9fafb;border-left:4px solid #4f46e5;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0 0 8px;color:#374151;font-size:15px;">
          <strong style="color:#111827;">${inviterName}</strong> has invited you to be their trustee on Legacy Keeper.
        </p>
        <div>${approvalBadge(approvalType)}</div>
        <p style="margin:8px 0 0;color:#6b7280;font-size:13px;">${description}</p>
      </div>

      <div style="background:#fef3c7;border-left:4px solid #f59e0b;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0;color:#92400e;font-size:14px;line-height:1.6;">
          <strong style="color:#78350f;">About Legacy Keeper:</strong> Legacy Keeper is a secure digital platform that helps individuals organize and protect their important information—financial accounts, legal documents, digital assets, and personal wishes. As a trustee, you'll help ensure ${inviterName}'s legacy is managed according to their wishes when the time comes.
        </p>
      </div>

      <p style="color:#374151;font-size:15px;line-height:1.6;">
        As a trustee, you play a critical role in ensuring ${inviterName}'s wishes and legacy are carried out
        with care and integrity. This is one of the most important responsibilities a person can entrust to another.
      </p>

      <h3 style="color:#111827;font-size:16px;margin:24px 0 12px;">Your responsibilities as a trustee:</h3>
      <ul style="color:#374151;font-size:14px;line-height:2;padding-left:20px;margin:0 0 32px;">
        <li>Safeguard access to important documents and accounts</li>
        <li>Act in accordance with the wishes outlined in the legacy plan</li>
        <li>Coordinate with nominees and family members when the time comes</li>
        <li>Verify and report incidents when required by the legacy protocol</li>
      </ul>

      <div style="text-align:center;margin:32px 0;">
        <a href="${invitationUrl}" style="${buttonStyle}">Review &amp; Respond to Invitation</a>
      </div>

      <p style="color:#9ca3af;font-size:13px;text-align:center;margin:0;">
        Or copy this link: <a href="${invitationUrl}" style="color:#4f46e5;">${invitationUrl}</a>
      </p>
    </div>

    <div style="${footerStyle}">
      <p style="color:#9ca3af;font-size:12px;margin:0 0 4px;">Legacy Keeper · Secure Digital Legacy Management</p>
      <p style="color:#d1d5db;font-size:11px;margin:0;">If you weren't expecting this email, you can safely ignore it.</p>
    </div>
  </div>
</body>
</html>`
}

export function debtLoanNotificationEmail({
  creatorName,
  transactionType,
  amount,
  startDate,
  purpose,
  interestAmount,
  approveUrl,
  rejectUrl,
}: {
  creatorName: string
  transactionType: string
  amount: number
  startDate: string
  purpose?: string | null
  interestAmount?: number | null
  approveUrl: string
  rejectUrl: string
}): { subject: string; html: string } {
  const subject = `${creatorName} has recorded a debt/loan entry involving you`

  const purposeRow =
    purpose
      ? `<tr style="border-top:1px solid #f3f4f6;">
          <td style="padding:8px 0;color:#6b7280;font-size:14px;width:140px;">Purpose</td>
          <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${purpose}</td>
        </tr>`
      : ""

  const interestRow =
    interestAmount != null
      ? `<tr style="border-top:1px solid #f3f4f6;">
          <td style="padding:8px 0;color:#6b7280;font-size:14px;width:140px;">Interest Amount</td>
          <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">₹${interestAmount.toLocaleString()}</td>
        </tr>`
      : ""

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="${baseStyle}">
  <div style="${cardStyle}">
    <div style="${headerStyle}">
      <div style="font-size:32px;margin-bottom:12px;">📋</div>
      <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Legacy Keeper</h1>
      <p style="color:#c7d2fe;margin:8px 0 0;font-size:14px;">Secure Digital Legacy Management</p>
    </div>

    <div style="${bodyStyle}">
      <p style="color:#6b7280;font-size:14px;margin:0 0 8px;">Action required</p>
      <h2 style="color:#111827;font-size:22px;margin:0 0 24px;">A debt/loan entry has been recorded involving you</h2>

      <div style="background:#f9fafb;border-left:4px solid #4f46e5;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0;color:#374151;font-size:15px;">
          <strong style="color:#111827;">${creatorName}</strong> has recorded a debt/loan entry that involves you on Legacy Keeper.
          Please review the details below and approve or reject this entry.
        </p>
      </div>

      <div style="background:#fef3c7;border-left:4px solid #f59e0b;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0;color:#92400e;font-size:14px;line-height:1.6;">
          <strong style="color:#78350f;">About Legacy Keeper:</strong> Legacy Keeper is a secure digital platform that helps individuals organize and protect their important financial information, including debts and loans. This entry has been recorded to maintain accurate financial records and ensure transparency between both parties.
        </p>
      </div>

      <h3 style="color:#111827;font-size:16px;margin:0 0 16px;">Entry Details</h3>
      <table style="width:100%;border-collapse:collapse;margin-bottom:32px;">
        <tbody>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:14px;width:140px;">Recorded by</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${creatorName}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Transaction Type</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${transactionType}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Principal Amount</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">₹${amount.toLocaleString()}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Start Date</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${startDate}</td>
          </tr>
          ${purposeRow}
          ${interestRow}
        </tbody>
      </table>

      <p style="color:#374151;font-size:15px;line-height:1.6;margin-bottom:24px;">
        Please review this entry and let us know if you agree with the details recorded.
        Your response will be noted on the record. Both parties will receive confirmation once you respond.
      </p>

      <div style="display:flex;gap:16px;margin:32px 0;text-align:center;">
        <a href="${approveUrl}" style="${buttonStyle};background:#059669;display:block;margin-bottom:12px;">
          ✓ Approve Entry
        </a>
        <a href="${rejectUrl}" style="${buttonStyle};background:#dc2626;display:block;">
          ✗ Reject Entry
        </a>
      </div>

      <p style="color:#9ca3af;font-size:13px;text-align:center;margin:0;">
        Approve: <a href="${approveUrl}" style="color:#059669;">${approveUrl}</a>
      </p>
      <p style="color:#9ca3af;font-size:13px;text-align:center;margin:8px 0 0;">
        Reject: <a href="${rejectUrl}" style="color:#dc2626;">${rejectUrl}</a>
      </p>
    </div>

    <div style="${footerStyle}">
      <p style="color:#9ca3af;font-size:12px;margin:0 0 4px;">Legacy Keeper · Secure Digital Legacy Management</p>
      <p style="color:#d1d5db;font-size:11px;margin:0;">If you weren't expecting this email, you can safely ignore it.</p>
    </div>
  </div>
</body>
</html>`

  return { subject, html }
}

export function paymentConfirmationEmail({
  payerName,
  amount,
  note,
  originalAmount,
  remainingDue,
  confirmUrl,
  rejectUrl,
}: {
  payerName: string
  amount: number
  note?: string | null
  originalAmount: number
  remainingDue: number
  confirmUrl: string
  rejectUrl: string
}): { subject: string; html: string } {
  const subject = `${payerName} has logged a payment of ₹${amount.toLocaleString("en-IN")} — please confirm`

  const noteRow = note
    ? `<tr style="border-top:1px solid #f3f4f6;">
        <td style="padding:8px 0;color:#6b7280;font-size:14px;width:160px;">Note</td>
        <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${note}</td>
      </tr>`
    : ""

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="${baseStyle}">
  <div style="${cardStyle}">
    <div style="${headerStyle}">
      <div style="font-size:32px;margin-bottom:12px;">💳</div>
      <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Legacy Keeper</h1>
      <p style="color:#c7d2fe;margin:8px 0 0;font-size:14px;">Payment Confirmation Required</p>
    </div>
    <div style="${bodyStyle}">
      <p style="color:#6b7280;font-size:14px;margin:0 0 8px;">Action required</p>
      <h2 style="color:#111827;font-size:22px;margin:0 0 24px;">
        <strong>${payerName}</strong> has logged a payment
      </h2>
      <div style="background:#f9fafb;border-left:4px solid #4f46e5;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0;color:#374151;font-size:15px;">
          Please confirm whether you have received this payment.
        </p>
      </div>
      <table style="width:100%;border-collapse:collapse;margin-bottom:32px;">
        <tbody>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:14px;width:160px;">Payment Amount</td>
            <td style="padding:8px 0;color:#059669;font-size:16px;font-weight:700;">₹${amount.toLocaleString("en-IN")}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Original Amount</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">₹${originalAmount.toLocaleString("en-IN")}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Remaining Due</td>
            <td style="padding:8px 0;color:#dc2626;font-size:14px;font-weight:600;">₹${remainingDue.toLocaleString("en-IN")}</td>
          </tr>
          ${noteRow}
        </tbody>
      </table>
      <div style="margin:32px 0;">
        <a href="${confirmUrl}" style="${buttonStyle};background:#059669;display:block;margin-bottom:12px;text-align:center;">
          ✓ Yes, I received this payment
        </a>
        <a href="${rejectUrl}" style="${buttonStyle};background:#dc2626;display:block;text-align:center;">
          ✗ No, I did not receive this
        </a>
      </div>
    </div>
    <div style="${footerStyle}">
      <p style="color:#9ca3af;font-size:12px;margin:0 0 4px;">Legacy Keeper · Secure Digital Legacy Management</p>
      <p style="color:#d1d5db;font-size:11px;margin:0;">If you weren't expecting this email, you can safely ignore it.</p>
    </div>
  </div>
</body>
</html>`

  return { subject, html }
}

/** Sent to the creator when a debt/loan entry is created or updated */
export function debtLoanStatusEmail({
  recipientName,
  action,
  person,
  transactionType,
  amount,
  approvalStatus,
  dashboardUrl,
}: {
  recipientName: string
  action: "created" | "updated"
  person: string
  transactionType: string
  amount: number
  approvalStatus: string
  dashboardUrl: string
}): { subject: string; html: string } {
  const subject = action === "created"
    ? `Debt/Loan entry created — ${person} (₹${amount.toLocaleString("en-IN")})`
    : `Debt/Loan entry updated — ${person} (₹${amount.toLocaleString("en-IN")})`

  const actionLabel = action === "created" ? "recorded" : "updated"
  const statusColor = approvalStatus === "approved" ? "#059669" : approvalStatus === "rejected" ? "#dc2626" : "#d97706"

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="${baseStyle}">
  <div style="${cardStyle}">
    <div style="${headerStyle}">
      <div style="font-size:32px;margin-bottom:12px;">📝</div>
      <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Legacy Keeper</h1>
      <p style="color:#c7d2fe;margin:8px 0 0;font-size:14px;">Debt/Loan ${actionLabel}</p>
    </div>
    <div style="${bodyStyle}">
      <p style="color:#6b7280;font-size:14px;margin:0 0 8px;">Hi ${recipientName},</p>
      <h2 style="color:#111827;font-size:20px;margin:0 0 20px;">
        Your debt/loan entry has been ${actionLabel}.
      </h2>
      <table style="width:100%;border-collapse:collapse;margin-bottom:28px;">
        <tbody>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:14px;width:140px;">Person</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${person}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Type</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${transactionType}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Amount</td>
            <td style="padding:8px 0;color:#111827;font-size:16px;font-weight:700;">₹${amount.toLocaleString("en-IN")}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Approval Status</td>
            <td style="padding:8px 0;font-size:14px;font-weight:600;color:${statusColor};">${approvalStatus}</td>
          </tr>
        </tbody>
      </table>
      <div style="text-align:center;margin:24px 0;">
        <a href="${dashboardUrl}" style="${buttonStyle}">View in Dashboard</a>
      </div>
    </div>
    <div style="${footerStyle}">
      <p style="color:#9ca3af;font-size:12px;margin:0 0 4px;">Legacy Keeper · Secure Digital Legacy Management</p>
    </div>
  </div>
</body>
</html>`

  return { subject, html }
}

/** Sent to operations email when a trustee reports an incident (Requirement 1.5) */
export function legacyIncidentReportedEmail({
  trusteeName,
  ownerName,
  reportedAt,
  dashboardUrl,
}: {
  trusteeName: string
  ownerName: string
  reportedAt: string
  dashboardUrl: string
}): { subject: string; html: string } {
  const subject = `Legacy Protocol Incident Reported — ${ownerName}`

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="${baseStyle}">
  <div style="${cardStyle}">
    <div style="${headerStyle}">
      <div style="font-size:32px;margin-bottom:12px;">🚨</div>
      <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Legacy Keeper</h1>
      <p style="color:#c7d2fe;margin:8px 0 0;font-size:14px;">Legacy Protocol — Incident Reported</p>
    </div>

    <div style="${bodyStyle}">
      <p style="color:#6b7280;font-size:14px;margin:0 0 8px;">Action required</p>
      <h2 style="color:#111827;font-size:22px;margin:0 0 24px;">An incident has been reported</h2>

      <div style="background:#fef3c7;border-left:4px solid #d97706;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0;color:#92400e;font-size:15px;">
          Trustee <strong>${trusteeName}</strong> has reported an incident for owner <strong>${ownerName}</strong>.
          Please review and acknowledge this report in the Operations Dashboard.
        </p>
      </div>

      <table style="width:100%;border-collapse:collapse;margin-bottom:32px;">
        <tbody>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:14px;width:140px;">Trustee</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${trusteeName}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Owner</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${ownerName}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Reported At</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${reportedAt}</td>
          </tr>
        </tbody>
      </table>

      <div style="text-align:center;margin:32px 0;">
        <a href="${dashboardUrl}" style="${buttonStyle}">View in Operations Dashboard</a>
      </div>

      <p style="color:#9ca3af;font-size:13px;text-align:center;margin:0;">
        Or copy this link: <a href="${dashboardUrl}" style="color:#4f46e5;">${dashboardUrl}</a>
      </p>
    </div>

    <div style="${footerStyle}">
      <p style="color:#9ca3af;font-size:12px;margin:0 0 4px;">Legacy Keeper · Secure Digital Legacy Management</p>
      <p style="color:#d1d5db;font-size:11px;margin:0;">This is an automated alert from the Legacy Protocol system.</p>
    </div>
  </div>
</body>
</html>`

  return { subject, html }
}

/** Sent to trustee when superadmin acknowledges the incident report (Requirement 2.5) */
export function legacyAcknowledgedEmail({
  trusteeName,
  ownerName,
  trusteeHubUrl,
}: {
  trusteeName: string
  ownerName: string
  trusteeHubUrl: string
}): { subject: string; html: string } {
  const subject = `Incident Report Acknowledged — Please Confirm Incident Type`

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="${baseStyle}">
  <div style="${cardStyle}">
    <div style="${headerStyle}">
      <div style="font-size:32px;margin-bottom:12px;">✅</div>
      <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Legacy Keeper</h1>
      <p style="color:#c7d2fe;margin:8px 0 0;font-size:14px;">Legacy Protocol — Report Acknowledged</p>
    </div>

    <div style="${bodyStyle}">
      <p style="color:#6b7280;font-size:14px;margin:0 0 8px;">Next step required</p>
      <h2 style="color:#111827;font-size:22px;margin:0 0 24px;">Hi ${trusteeName}, your report has been acknowledged</h2>

      <div style="background:#d1fae5;border-left:4px solid #059669;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0;color:#065f46;font-size:15px;">
          The operations team has acknowledged your incident report for <strong>${ownerName}</strong>.
          You may now proceed to confirm the incident type in the Trustee Hub.
        </p>
      </div>

      <p style="color:#374151;font-size:15px;line-height:1.6;">
        Please log in to the Trustee Hub to confirm the type of incident and continue the legacy protocol process.
        You will be asked to select the incident type and upload a supporting certificate.
      </p>

      <div style="text-align:center;margin:32px 0;">
        <a href="${trusteeHubUrl}" style="${buttonStyle}">Go to Trustee Hub</a>
      </div>

      <p style="color:#9ca3af;font-size:13px;text-align:center;margin:0;">
        Or copy this link: <a href="${trusteeHubUrl}" style="color:#4f46e5;">${trusteeHubUrl}</a>
      </p>
    </div>

    <div style="${footerStyle}">
      <p style="color:#9ca3af;font-size:12px;margin:0 0 4px;">Legacy Keeper · Secure Digital Legacy Management</p>
      <p style="color:#d1d5db;font-size:11px;margin:0;">If you weren't expecting this email, you can safely ignore it.</p>
    </div>
  </div>
</body>
</html>`

  return { subject, html }
}

/** Sent to operations email when trustee uploads a supporting certificate (Requirement 4.5) */
export function legacyCertificateUploadedEmail({
  trusteeName,
  ownerName,
  incidentType,
  dashboardUrl,
}: {
  trusteeName: string
  ownerName: string
  incidentType: string
  dashboardUrl: string
}): { subject: string; html: string } {
  const subject = `Certificate Uploaded for Review — ${ownerName}`

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="${baseStyle}">
  <div style="${cardStyle}">
    <div style="${headerStyle}">
      <div style="font-size:32px;margin-bottom:12px;">📄</div>
      <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Legacy Keeper</h1>
      <p style="color:#c7d2fe;margin:8px 0 0;font-size:14px;">Legacy Protocol — Certificate Ready for Review</p>
    </div>

    <div style="${bodyStyle}">
      <p style="color:#6b7280;font-size:14px;margin:0 0 8px;">Action required</p>
      <h2 style="color:#111827;font-size:22px;margin:0 0 24px;">A supporting certificate has been uploaded</h2>

      <div style="background:#dbeafe;border-left:4px solid #1e40af;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0;color:#1e3a8a;font-size:15px;">
          Trustee <strong>${trusteeName}</strong> has uploaded a supporting certificate for owner <strong>${ownerName}</strong>.
          Please review and verify the certificate in the Operations Dashboard.
        </p>
      </div>

      <table style="width:100%;border-collapse:collapse;margin-bottom:32px;">
        <tbody>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:14px;width:140px;">Trustee</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${trusteeName}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Owner</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${ownerName}</td>
          </tr>
          <tr style="border-top:1px solid #f3f4f6;">
            <td style="padding:8px 0;color:#6b7280;font-size:14px;">Incident Type</td>
            <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:500;">${incidentType}</td>
          </tr>
        </tbody>
      </table>

      <div style="text-align:center;margin:32px 0;">
        <a href="${dashboardUrl}" style="${buttonStyle}">Review Certificate in Dashboard</a>
      </div>

      <p style="color:#9ca3af;font-size:13px;text-align:center;margin:0;">
        Or copy this link: <a href="${dashboardUrl}" style="color:#4f46e5;">${dashboardUrl}</a>
      </p>
    </div>

    <div style="${footerStyle}">
      <p style="color:#9ca3af;font-size:12px;margin:0 0 4px;">Legacy Keeper · Secure Digital Legacy Management</p>
      <p style="color:#d1d5db;font-size:11px;margin:0;">This is an automated alert from the Legacy Protocol system.</p>
    </div>
  </div>
</body>
</html>`

  return { subject, html }
}

/** Sent to trustee when superadmin rejects the uploaded certificate (Requirement 5.5) */
export function legacyCertificateRejectedEmail({
  trusteeName,
  ownerName,
  trusteeHubUrl,
}: {
  trusteeName: string
  ownerName: string
  trusteeHubUrl: string
}): { subject: string; html: string } {
  const subject = `Certificate Rejected — Please Re-upload`

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="${baseStyle}">
  <div style="${cardStyle}">
    <div style="${headerStyle}">
      <div style="font-size:32px;margin-bottom:12px;">⚠️</div>
      <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Legacy Keeper</h1>
      <p style="color:#c7d2fe;margin:8px 0 0;font-size:14px;">Legacy Protocol — Certificate Rejected</p>
    </div>

    <div style="${bodyStyle}">
      <p style="color:#6b7280;font-size:14px;margin:0 0 8px;">Action required</p>
      <h2 style="color:#111827;font-size:22px;margin:0 0 24px;">Hi ${trusteeName}, your certificate was rejected</h2>

      <div style="background:#fee2e2;border-left:4px solid #dc2626;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0;color:#991b1b;font-size:15px;">
          The supporting certificate you uploaded for <strong>${ownerName}</strong> has been rejected by the operations team.
          Please upload a new, valid certificate to continue the legacy protocol process.
        </p>
      </div>

      <p style="color:#374151;font-size:15px;line-height:1.6;">
        Please ensure the certificate is clear, legible, and in an accepted format (PDF, JPG, JPEG, or PNG) with a maximum size of 10 MB.
        Log in to the Trustee Hub to upload a replacement certificate.
      </p>

      <div style="text-align:center;margin:32px 0;">
        <a href="${trusteeHubUrl}" style="${buttonStyle}">Go to Trustee Hub</a>
      </div>

      <p style="color:#9ca3af;font-size:13px;text-align:center;margin:0;">
        Or copy this link: <a href="${trusteeHubUrl}" style="color:#4f46e5;">${trusteeHubUrl}</a>
      </p>
    </div>

    <div style="${footerStyle}">
      <p style="color:#9ca3af;font-size:12px;margin:0 0 4px;">Legacy Keeper · Secure Digital Legacy Management</p>
      <p style="color:#d1d5db;font-size:11px;margin:0;">If you weren't expecting this email, you can safely ignore it.</p>
    </div>
  </div>
</body>
</html>`

  return { subject, html }
}

/** Sent to each nominee when the owner's legacy is released (Requirement 6.5) */
export function legacyReleasedEmail({
  nomineeName,
  ownerName,
  nomineeViewUrl,
}: {
  nomineeName: string
  ownerName: string
  nomineeViewUrl: string
}): { subject: string; html: string } {
  const subject = `Legacy Data Now Available — ${ownerName}`

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="${baseStyle}">
  <div style="${cardStyle}">
    <div style="${headerStyle}">
      <div style="font-size:32px;margin-bottom:12px;">🔓</div>
      <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Legacy Keeper</h1>
      <p style="color:#c7d2fe;margin:8px 0 0;font-size:14px;">Legacy Protocol — Legacy Released</p>
    </div>

    <div style="${bodyStyle}">
      <p style="color:#6b7280;font-size:14px;margin:0 0 8px;">Important notice</p>
      <h2 style="color:#111827;font-size:22px;margin:0 0 24px;">Hi ${nomineeName}, legacy data is now accessible</h2>

      <div style="background:#f9fafb;border-left:4px solid #4f46e5;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0;color:#374151;font-size:15px;">
          The legacy data of <strong>${ownerName}</strong> has been released and is now available for you to access.
          As a nominated beneficiary, you can view the information you have been granted access to.
        </p>
      </div>

      <p style="color:#374151;font-size:15px;line-height:1.6;">
        Please treat this information with the utmost care and respect. The data has been entrusted to you
        in accordance with the wishes of <strong>${ownerName}</strong>.
      </p>

      <div style="text-align:center;margin:32px 0;">
        <a href="${nomineeViewUrl}" style="${buttonStyle}">Access Legacy Data</a>
      </div>

      <p style="color:#9ca3af;font-size:13px;text-align:center;margin:0;">
        Or copy this link: <a href="${nomineeViewUrl}" style="color:#4f46e5;">${nomineeViewUrl}</a>
      </p>
    </div>

    <div style="${footerStyle}">
      <p style="color:#9ca3af;font-size:12px;margin:0 0 4px;">Legacy Keeper · Secure Digital Legacy Management</p>
      <p style="color:#d1d5db;font-size:11px;margin:0;">If you weren't expecting this email, please contact support.</p>
    </div>
  </div>
</body>
</html>`

  return { subject, html }
}
