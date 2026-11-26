/**
 * Feature: supabase-to-pocketbase-migration
 * Property 7: Notification persistence
 *
 * For any notification payload created for a user, fetching that user's
 * notifications should include the created notification with matching
 * title, message, and type.
 *
 * Validates: Requirements 8.1, 8.2
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import * as fc from 'fast-check'

// ---------------------------------------------------------------------------
// In-memory store simulating the notifications collection
// ---------------------------------------------------------------------------

type NotifRecord = Record<string, unknown>
const notifStore: Map<string, NotifRecord> = new Map()

function makeMockPB() {
  return {
    authStore: {
      model: null as Record<string, unknown> | null,
    },
    collection: (name: string) => {
      if (name !== 'notifications') throw new Error(`Unexpected collection: ${name}`)
      return {
        create: vi.fn(async (data: NotifRecord) => {
          const id = `notif_${Math.random().toString(36).slice(2)}`
          const record = { id, is_read: false, created: new Date().toISOString(), ...data }
          notifStore.set(id, record)
          return record
        }),
        getFullList: vi.fn(async (opts?: { filter?: string; sort?: string }) => {
          let items = Array.from(notifStore.values())
          if (opts?.filter) {
            // Parse simple equality: field = "value"
            const match = opts.filter.match(/^(\w+)\s*=\s*"([^"]*)"$/)
            if (match) {
              const [, field, value] = match
              items = items.filter(r => String(r[field]) === value)
            }
          }
          return items
        }),
      }
    },
  }
}

let mockPBInstance = makeMockPB()

vi.mock('./client', () => ({
  getPocketBase: () => mockPBInstance,
}))

import { getNotifications } from '../../app/actions/notifications'

// ---------------------------------------------------------------------------

describe('Property 7: Notification persistence', () => {
  beforeEach(() => {
    notifStore.clear()
    mockPBInstance = makeMockPB()
    vi.clearAllMocks()
  })

  it(
    'for any notification payload created for a user, fetching that user\'s notifications includes it with matching fields',
    async () => {
      const notifTypeArb = fc.constantFrom(
        'invitation_sent',
        'invitation_received',
        'system',
        'alert',
        'nominee_request',
        'nominee_request_sent'
      )
      const titleArb = fc.string({ minLength: 1, maxLength: 80 })
      const messageArb = fc.string({ minLength: 1, maxLength: 200 })
      const userIdArb = fc.string({ minLength: 5, maxLength: 20 })

      await fc.assert(
        fc.asyncProperty(
          userIdArb,
          titleArb,
          messageArb,
          notifTypeArb,
          async (userId, title, message, type) => {
            // Reset store for each iteration
            notifStore.clear()
            mockPBInstance = makeMockPB()

            // Set the authenticated user
            mockPBInstance.authStore.model = { id: userId }

            // Create a notification directly in the store (simulating server-side insert)
            const pb = mockPBInstance
            const created = await pb.collection('notifications').create({
              user_id: userId,
              title,
              message,
              type,
              is_read: false,
            })

            // Fetch notifications for this user
            const notifications = await getNotifications()

            // The created notification must appear in the results
            const found = notifications.find(n => n.id === created.id)
            expect(found).toBeDefined()
            expect(found?.title).toBe(title)
            expect(found?.message).toBe(message)
            expect(found?.type).toBe(type)
          }
        ),
        { numRuns: 100 }
      )
    }
  )
})
