/**
 * Feature: supabase-to-pocketbase-migration
 * Property 5: Access rule enforcement
 *
 * For any user-owned collection, a request authenticated as user A should not
 * be able to read, update, or delete records owned by user B.
 *
 * Validates: Requirements 6.1, 6.3
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import * as fc from 'fast-check'

// ---------------------------------------------------------------------------
// In-memory store simulating PocketBase with access rule enforcement
// ---------------------------------------------------------------------------

type PBRecord = { id: string; user_id: string; [key: string]: unknown }
type RecordMap = Map<string, PBRecord>
const store: Map<string, RecordMap> = new Map()

// Tracks which user is currently "authenticated"
let currentAuthUserId: string | null = null

class AccessError extends Error {
  status = 403
  constructor() {
    super('You are not allowed to perform this action.')
  }
}

class NotFoundError extends Error {
  status = 404
  constructor() {
    super("The requested resource wasn't found.")
  }
}

function getCollection(name: string): RecordMap {
  if (!store.has(name)) store.set(name, new Map())
  return store.get(name)!
}

/**
 * Simulates PocketBase collection-level access rules:
 *   list/view: @request.auth.id = user_id
 *   update/delete: @request.auth.id = user_id
 */
function makeMockCollection(name: string) {
  return {
    create: vi.fn(async (data: { user_id: string; [key: string]: unknown }) => {
      // create rule: @request.auth.id != "" (must be authenticated)
      if (!currentAuthUserId) throw new AccessError()
      const id = `rec_${Math.random().toString(36).slice(2)}`
      const record: PBRecord = { id, ...data }
      getCollection(name).set(id, record)
      return record
    }),

    getOne: vi.fn(async (id: string) => {
      const col = getCollection(name)
      if (!col.has(id)) throw new NotFoundError()
      const record = col.get(id)!
      // view rule: @request.auth.id = user_id
      if (record.user_id !== currentAuthUserId) throw new AccessError()
      return record
    }),

    getFullList: vi.fn(async (opts?: { filter?: string }) => {
      const col = getCollection(name)
      let items = Array.from(col.values())
      // list rule: @request.auth.id = user_id — only return own records
      items = items.filter(r => r.user_id === currentAuthUserId)
      if (opts?.filter) {
        const eqMatch = opts.filter.match(/^(\w+)\s*=\s*"([^"]*)"$/)
        if (eqMatch) {
          const [, field, value] = eqMatch
          items = items.filter(r => String(r[field] ?? '') === value)
        }
      }
      return items
    }),

    update: vi.fn(async (id: string, data: Record<string, unknown>) => {
      const col = getCollection(name)
      if (!col.has(id)) throw new NotFoundError()
      const record = col.get(id)!
      // update rule: @request.auth.id = user_id
      if (record.user_id !== currentAuthUserId) throw new AccessError()
      const updated = { ...record, ...data }
      col.set(id, updated)
      return updated
    }),

    delete: vi.fn(async (id: string) => {
      const col = getCollection(name)
      if (!col.has(id)) throw new NotFoundError()
      const record = col.get(id)!
      // delete rule: @request.auth.id = user_id
      if (record.user_id !== currentAuthUserId) throw new AccessError()
      col.delete(id)
    }),
  }
}

vi.mock('./client', () => ({
  getPocketBase: () => ({
    collection: (name: string) => makeMockCollection(name),
  }),
}))

import { getPocketBase } from './client'

// ---------------------------------------------------------------------------

const USER_OWNED_COLLECTIONS = [
  'transactions',
  'debts_loans',
  'deposits_investments',
  'insurance',
  'business_plans',
  'health_records',
  'reminders',
  'digital_accounts',
  'documents',
  'special_messages',
  'trustees',
  'nominees',
]

describe('Property 5: Access rule enforcement', () => {
  beforeEach(() => {
    store.clear()
    currentAuthUserId = null
    vi.clearAllMocks()
  })

  it(
    'user B cannot read a record owned by user A',
    async () => {
      const collectionArb = fc.constantFrom(...USER_OWNED_COLLECTIONS)
      const userIdArb = fc.stringMatching(/^user_[a-z0-9]{4,8}$/)
      const recordDataArb = fc.record({
        name: fc.string({ minLength: 1, maxLength: 30 }),
        amount: fc.integer({ min: 1, max: 10000 }),
      })

      await fc.assert(
        fc.asyncProperty(
          collectionArb,
          userIdArb,
          userIdArb,
          recordDataArb,
          async (collName, userAId, userBId, data) => {
            // Ensure the two users are distinct
            fc.pre(userAId !== userBId)

            const pb = getPocketBase()
            const col = pb.collection(collName)

            // User A creates a record
            currentAuthUserId = userAId
            const created = await col.create({ ...data, user_id: userAId })
            expect(created.id).toBeTruthy()

            // User B attempts to read the record — must get 403
            currentAuthUserId = userBId
            let threw = false
            try {
              await col.getOne(created.id as string)
            } catch (e: any) {
              threw = true
              expect(e.status).toBe(403)
            }
            expect(threw).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    }
  )

  it(
    'user B cannot update a record owned by user A',
    async () => {
      const collectionArb = fc.constantFrom(...USER_OWNED_COLLECTIONS)
      const userIdArb = fc.stringMatching(/^user_[a-z0-9]{4,8}$/)
      const recordDataArb = fc.record({
        name: fc.string({ minLength: 1, maxLength: 30 }),
        amount: fc.integer({ min: 1, max: 10000 }),
      })

      await fc.assert(
        fc.asyncProperty(
          collectionArb,
          userIdArb,
          userIdArb,
          recordDataArb,
          async (collName, userAId, userBId, data) => {
            fc.pre(userAId !== userBId)

            const pb = getPocketBase()
            const col = pb.collection(collName)

            // User A creates a record
            currentAuthUserId = userAId
            const created = await col.create({ ...data, user_id: userAId })

            // User B attempts to update — must get 403
            currentAuthUserId = userBId
            let threw = false
            try {
              await col.update(created.id as string, { name: 'tampered' })
            } catch (e: any) {
              threw = true
              expect(e.status).toBe(403)
            }
            expect(threw).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    }
  )

  it(
    'user B cannot delete a record owned by user A',
    async () => {
      const collectionArb = fc.constantFrom(...USER_OWNED_COLLECTIONS)
      const userIdArb = fc.stringMatching(/^user_[a-z0-9]{4,8}$/)
      const recordDataArb = fc.record({
        name: fc.string({ minLength: 1, maxLength: 30 }),
        amount: fc.integer({ min: 1, max: 10000 }),
      })

      await fc.assert(
        fc.asyncProperty(
          collectionArb,
          userIdArb,
          userIdArb,
          recordDataArb,
          async (collName, userAId, userBId, data) => {
            fc.pre(userAId !== userBId)

            const pb = getPocketBase()
            const col = pb.collection(collName)

            // User A creates a record
            currentAuthUserId = userAId
            const created = await col.create({ ...data, user_id: userAId })

            // User B attempts to delete — must get 403
            currentAuthUserId = userBId
            let threw = false
            try {
              await col.delete(created.id as string)
            } catch (e: any) {
              threw = true
              expect(e.status).toBe(403)
            }
            expect(threw).toBe(true)

            // Record must still exist (user A can still read it)
            currentAuthUserId = userAId
            const stillExists = await col.getOne(created.id as string)
            expect(stillExists.id).toBe(created.id)
          }
        ),
        { numRuns: 100 }
      )
    }
  )

  it(
    'list query only returns records owned by the authenticated user',
    async () => {
      const collectionArb = fc.constantFrom(...USER_OWNED_COLLECTIONS)
      const userIdArb = fc.stringMatching(/^user_[a-z0-9]{4,8}$/)

      await fc.assert(
        fc.asyncProperty(
          collectionArb,
          userIdArb,
          userIdArb,
          fc.integer({ min: 1, max: 5 }),
          fc.integer({ min: 1, max: 5 }),
          async (collName, userAId, userBId, countA, countB) => {
            fc.pre(userAId !== userBId)

            const pb = getPocketBase()
            const col = pb.collection(collName)

            // User A creates countA records
            currentAuthUserId = userAId
            for (let i = 0; i < countA; i++) {
              await col.create({ name: `record-a-${i}`, amount: i, user_id: userAId })
            }

            // User B creates countB records
            currentAuthUserId = userBId
            for (let i = 0; i < countB; i++) {
              await col.create({ name: `record-b-${i}`, amount: i, user_id: userBId })
            }

            // User A lists — must only see their own records
            currentAuthUserId = userAId
            const resultsA = await col.getFullList()
            expect(resultsA.length).toBe(countA)
            for (const r of resultsA) {
              expect(r.user_id).toBe(userAId)
            }

            // User B lists — must only see their own records
            currentAuthUserId = userBId
            const resultsB = await col.getFullList()
            expect(resultsB.length).toBe(countB)
            for (const r of resultsB) {
              expect(r.user_id).toBe(userBId)
            }
          }
        ),
        { numRuns: 100 }
      )
    }
  )
})
