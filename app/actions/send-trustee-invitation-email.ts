"use server"

import { sendMail } from "@/lib/mailer"
import { trusteeInviteEmail } from "@/lib/email-templates"

interface TrusteeInvitationEmailParams {
  trusteeId: string
  trusteeName: string
  trusteeEmail: string
  inviterName: string
  invitationToken: string
  approvalType: string
}

export async function sendTrusteeInvitationEmail({
  trusteeId,
  trusteeName,
  trusteeEmail,
  inviterName,
  invitationToken,
  approvalType,
}: TrusteeInvitationEmailParams) {
  const invitationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/verify-trustee?token=${invitationToken}`

  const html = trusteeInviteEmail({ trusteeName, inviterName, invitationUrl, approvalType })

  await sendMail({
    to: trusteeEmail,
    subject: `${inviterName} has invited you to be their trustee on Legacy Keeper`,
    html,
    text: `Hi ${trusteeName}, ${inviterName} has invited you to be their trustee on Legacy Keeper (${approvalType}). Review your invitation here: ${invitationUrl}`,
  })

  return { success: true }
}
