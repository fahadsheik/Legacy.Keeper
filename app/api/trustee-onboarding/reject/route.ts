import { NextRequest, NextResponse } from "next/server"
import {
  rejectTrusteeInvitationByToken,
  rejectTrusteeInvitation,
  rejectTrusteeInvitationFromSession,
} from "@/app/actions/trustees"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { token, trusteeId, reason } = body

    let result

    if (token) {
      // Token-only path — works whether or not the user has an account
      result = await rejectTrusteeInvitationByToken(token, reason)
    } else if (trusteeId) {
      result = await rejectTrusteeInvitationFromSession()
    } else {
      result = await rejectTrusteeInvitationFromSession()
    }

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 })
    }

    return NextResponse.json({ success: true, data: result.data })
  } catch (error) {
    console.error("Error in trustee reject API:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
