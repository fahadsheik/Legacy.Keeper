import { NextResponse } from 'next/server'

// PocketBase handles auth via its own authStore — no OAuth code exchange needed.
// This route handles any redirect-based flows (e.g. email verification links).
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const next = searchParams.get('next') ?? '/dashboard'

  // Redirect to the intended destination; PocketBase auth state is managed client-side
  return NextResponse.redirect(`${origin}${next}`)
}
