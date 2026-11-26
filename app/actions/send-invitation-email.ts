"use server"

import { sendMail } from "@/lib/mailer"
import { nomineeInviteEmail } from "@/lib/email-templates"

interface NomineeInvitationEmailParams {
  nomineeId: string
  nomineeName: string
  nomineeEmail: string
  inviterName: string
  invitationToken: string
  approvalType?: string
}

export async function sendInvitationEmail({
  nomineeId,
  nomineeName,
  nomineeEmail,
  inviterName,
  invitationToken,
  approvalType,
}: NomineeInvitationEmailParams) {
  const invitationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/verify-nominee?token=${invitationToken}`

  const html = nomineeInviteEmail({ nomineeName, inviterName, invitationUrl, approvalType })

  await sendMail({
    to: nomineeEmail,
    subject: `${inviterName} has selected you as their nominee on Legacy Keeper`,
    html,
    text: `Hi ${nomineeName}, ${inviterName} has selected you as their nominee on Legacy Keeper. Review your invitation here: ${invitationUrl}`,
  })

  return { success: true }
}
