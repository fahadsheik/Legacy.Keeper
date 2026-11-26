import { NextRequest, NextResponse } from "next/server"
import {
  acceptTrusteeInvitationByToken,
  acceptTrusteeInvitation,
  acceptTrusteeInvitationFromSession,
} from "@/app/actions/trustees"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { token, trusteeId } = body

    let result

    if (token) {
      // Token-only path — works whether or not the user has an account
      result = await acceptTrusteeInvitationByToken(token)
    } else if (trusteeId) {
      result = await acceptTrusteeInvitationFromSession()
    } else {
      result = await acceptTrusteeInvitationFromSession()
    }

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 })
    }

    return NextResponse.json({ success: true, data: result.data })
  } catch (error) {
    console.error("Error in trustee accept API:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
