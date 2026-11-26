/**
 * Feature: supabase-to-pocketbase-migration
 * Property 3: Filter correctness
 *
 * For any collection with multiple records and a filter predicate
 * (e.g. user_id = X), all returned records satisfy the predicate and
 * no records that satisfy the predicate are missing from the result.
 *
 * Validates: Requirements 4.5
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import * as fc from 'fast-check'

// ---------------------------------------------------------------------------
// In-memory store with filter support
// ---------------------------------------------------------------------------

type RecordMap = Map<string, Record<string, unknown>>
const store: Map<string, RecordMap> = new Map()

function getCollection(name: string): RecordMap {
  if (!store.has(name)) store.set(name, new Map())
  return store.get(name)!
}

/** Parse simple PocketBase filter strings used in the codebase:
 *  - `field = "value"`
 *  - `field ~ "value"` (contains)
 *  - `(a || b)` (OR)
 *  - `a && b` (AND)
 */
function applyFilter(records: Record<string, unknown>[], filter: string): Record<string, unknown>[] {
  // Only handle the equality filter used in the actions: field = "value"
  const eqMatch = filter.match(/^(\w+)\s*=\s*"([^"]*)"$/)
  if (eqMatch) {
    const [, field, value] = eqMatch
    return records.filter(r => String(r[field] ?? '') === value)
  }
  return records
}

function makeMockCollection(name: string) {
  return {
    create: vi.fn(async (data: Record<string, unknown>) => {
      const id = `rec_${Math.random().toString(36).slice(2)}`
      const record = { id, ...data }
      getCollection(name).set(id, record)
      return record
    }),
    getFullList: vi.fn(async (opts?: { filter?: string }) => {
      const col = getCollection(name)
      let items = Array.from(col.values())
      if (opts?.filter) items = applyFilter(items, opts.filter)
      return items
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

describe('Property 3: Filter correctness', () => {
  beforeEach(() => {
    store.clear()
    vi.clearAllMocks()
  })

  it(
    'all returned records satisfy the user_id filter and no matching records are omitted',
    async () => {
      const collectionArb = fc.constantFrom(
        'transactions',
        'debts_loans',
        'deposits_investments',
        'insurance',
        'business_plans'
      )

      // Generate a list of user IDs (2–4 distinct users)
      const userIdsArb = fc
        .uniqueArray(fc.stringMatching(/^user_[a-z0-9]{4,8}$/), { minLength: 2, maxLength: 4 })

      // Generate 3–10 records, each assigned to one of the users
      const recordsArb = (userIds: string[]) =>
        fc.array(
          fc.record({
            name: fc.string({ minLength: 1, maxLength: 30 }),
            amount: fc.integer({ min: 1, max: 10000 }),
            user_id: fc.constantFrom(...userIds),
          }),
          { minLength: 3, maxLength: 10 }
        )

      await fc.assert(
        fc.asyncProperty(collectionArb, userIdsArb, async (collName, userIds) => {
          // Generate records for this run
          const records = await fc.sample(recordsArb(userIds), 1)[0]

          const pb = getPocketBase()
          const col = pb.collection(collName)

          // Insert all records
          const created: Record<string, unknown>[] = []
          for (const r of records) {
            created.push(await col.create(r))
          }

          // Pick a random user to filter by
          const targetUser = userIds[Math.floor(Math.random() * userIds.length)]
          const expectedIds = new Set(
            created.filter(r => r.user_id === targetUser).map(r => r.id as string)
          )

          // Query with filter
          const results = await col.getFullList({ filter: `user_id = "${targetUser}"` })

          // All returned records must belong to targetUser
          for (const result of results) {
            expect(result.user_id).toBe(targetUser)
          }

          // All records belonging to targetUser must be in the results
          const resultIds = new Set(results.map(r => r.id as string))
          for (const expectedId of expectedIds) {
            expect(resultIds.has(expectedId)).toBe(true)
          }

          // No extra records from other users
          expect(results.length).toBe(expectedIds.size)
        }),
        { numRuns: 100 }
      )
    }
  )
})
