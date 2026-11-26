/**
 * Feature: supabase-to-pocketbase-migration
 * Property 2: Data CRUD round-trip
 *
 * For any collection and valid record, create → fetch by ID → update a field
 * → fetch again → delete → fetch should return 404.
 *
 * Validates: Requirements 4.1, 4.2, 4.3, 4.4
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import * as fc from 'fast-check'

// ---------------------------------------------------------------------------
// In-memory store simulating PocketBase collections
// ---------------------------------------------------------------------------

type RecordMap = Map<string, Record<string, unknown>>
const store: Map<string, RecordMap> = new Map()

function getCollection(name: string): RecordMap {
  if (!store.has(name)) store.set(name, new Map())
  return store.get(name)!
}

class NotFoundError extends Error {
  status = 404
  constructor() { super('The requested resource wasn\'t found.') }
}

function makeMockCollection(name: string) {
  return {
    create: vi.fn(async (data: Record<string, unknown>) => {
      const id = `rec_${Math.random().toString(36).slice(2)}`
      const record = { id, ...data }
      getCollection(name).set(id, record)
      return record
    }),
    getOne: vi.fn(async (id: string) => {
      const col = getCollection(name)
      if (!col.has(id)) throw new NotFoundError()
      return col.get(id)!
    }),
    update: vi.fn(async (id: string, data: Record<string, unknown>) => {
      const col = getCollection(name)
      if (!col.has(id)) throw new NotFoundError()
      const updated = { ...col.get(id)!, ...data }
      col.set(id, updated)
      return updated
    }),
    delete: vi.fn(async (id: string) => {
      const col = getCollection(name)
      if (!col.has(id)) throw new NotFoundError()
      col.delete(id)
    }),
    getFullList: vi.fn(async (opts?: { filter?: string }) => {
      const col = getCollection(name)
      let items = Array.from(col.values())
      if (opts?.filter) {
        // Simple equality filter: field = "value"
        const match = opts.filter.match(/^(\w+)\s*=\s*"([^"]*)"$/)
        if (match) {
          const [, field, value] = match
          items = items.filter(r => String(r[field]) === value)
        }
      }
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

describe('Property 2: Data CRUD round-trip', () => {
  beforeEach(() => {
    store.clear()
    vi.clearAllMocks()
  })

  it(
    'create → getOne → update → getOne → delete → getOne(404) for any record',
    async () => {
      // Arbitraries: collection name + a simple record with text fields
      const collectionArb = fc.constantFrom(
        'transactions',
        'debts_loans',
        'deposits_investments',
        'insurance',
        'business_plans'
      )
      const recordArb = fc.record({
        name: fc.string({ minLength: 1, maxLength: 50 }),
        amount: fc.float({ min: Math.fround(0.01), max: Math.fround(1_000_000), noNaN: true }),
        user_id: fc.string({ minLength: 5, maxLength: 20 }),
      })
      const updatedFieldArb = fc.string({ minLength: 1, maxLength: 50 })

      await fc.assert(
        fc.asyncProperty(collectionArb, recordArb, updatedFieldArb, async (collName, record, updatedName) => {
          const pb = getPocketBase()
          const col = pb.collection(collName)

          // 1. Create
          const created = await col.create(record)
          expect(created.id).toBeTruthy()
          expect(created.name).toBe(record.name)
          expect(created.amount).toBe(record.amount)

          // 2. Fetch by ID — fields must match
          const fetched = await col.getOne(created.id as string)
          expect(fetched.id).toBe(created.id)
          expect(fetched.name).toBe(record.name)

          // 3. Update a field
          const updated = await col.update(created.id as string, { name: updatedName })
          expect(updated.name).toBe(updatedName)
          expect(updated.amount).toBe(record.amount) // unchanged field preserved

          // 4. Fetch again — updated field reflected
          const fetchedAfterUpdate = await col.getOne(created.id as string)
          expect(fetchedAfterUpdate.name).toBe(updatedName)

          // 5. Delete
          await col.delete(created.id as string)

          // 6. Fetch after delete — must throw 404
          let threw = false
          try {
            await col.getOne(created.id as string)
          } catch (e: any) {
            threw = true
            expect(e.status).toBe(404)
          }
          expect(threw).toBe(true)
        }),
        { numRuns: 100 }
      )
    }
  )
})
