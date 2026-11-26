import { getPocketBase } from '@/lib/pocketbase/client'
import { getUserFromCookie } from '@/lib/pocketbase/auth'
import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  try {
    const user = await getUserFromCookie()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const pb = getPocketBase()
    let data = null
    try {
      const results = await pb.collection('user_tutorial_settings').getFullList({
        filter: `user_id = "${user.id}"`,
      })
      data = results[0] ?? null
    } catch { /* not found */ }

    const settings = data || {
      completed_tutorials: {},
      tutorial_preferences: {
        auto_start: true,
        show_hints: true,
        skip_completed: true,
      },
    }

    return NextResponse.json(settings)
  } catch (error) {
    console.error('Error in tutorial settings GET:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromCookie()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { completed_tutorials, tutorial_preferences } = body

    const pb = getPocketBase()

    // Check if record exists
    const existing = await pb.collection('user_tutorial_settings').getFullList({
      filter: `user_id = "${user.id}"`,
    })

    const payload = {
      user_id: user.id,
      completed_tutorials: completed_tutorials || {},
      tutorial_preferences: tutorial_preferences || {
        auto_start: true,
        show_hints: true,
        skip_completed: true,
      },
    }

    let data
    if (existing.length > 0) {
      data = await pb.collection('user_tutorial_settings').update(existing[0].id, payload)
    } else {
      data = await pb.collection('user_tutorial_settings').create(payload)
    }

    return NextResponse.json({
      success: true,
      data: {
        completed_tutorials: data.completed_tutorials,
        tutorial_preferences: data.tutorial_preferences,
      }
    })
  } catch (error) {
    console.error('Error in tutorial settings POST:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getUserFromCookie()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { route, completed } = body

    if (!route || typeof completed !== 'boolean') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }

    const pb = getPocketBase()

    // Get current settings
    const existing = await pb.collection('user_tutorial_settings').getFullList({
      filter: `user_id = "${user.id}"`,
    })

    const currentCompletedTutorials = (existing[0]?.completed_tutorials as Record<string, boolean>) || {}
    const updatedCompletedTutorials = { ...currentCompletedTutorials, [route]: completed }

    const payload = { user_id: user.id, completed_tutorials: updatedCompletedTutorials }

    if (existing.length > 0) {
      await pb.collection('user_tutorial_settings').update(existing[0].id, payload)
    } else {
      await pb.collection('user_tutorial_settings').create(payload)
    }

    return NextResponse.json({
      success: true,
      completed_tutorials: updatedCompletedTutorials,
    })
  } catch (error) {
    console.error('Error in tutorial settings PATCH:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
