/**
 * Feature: supabase-to-pocketbase-migration
 * Property 4: File upload round-trip
 *
 * For any file buffer uploaded to a record, getFileUrl returns a non-empty URL string.
 *
 * Validates: Requirements 5.1, 5.2
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import * as fc from 'fast-check'

// ---------------------------------------------------------------------------
// Mock PocketBase client
// ---------------------------------------------------------------------------

type RecordMap = Map<string, Record<string, unknown>>
const store: Map<string, RecordMap> = new Map()

function getCollection(name: string): RecordMap {
  if (!store.has(name)) store.set(name, new Map())
  return store.get(name)!
}

const MOCK_PB_URL = 'http://127.0.0.1:8090'

function makeFileUrl(record: Record<string, unknown>, filename: string): string {
  const collectionId = record.collectionId as string
  const id = record.id as string
  return `${MOCK_PB_URL}/api/files/${collectionId}/${id}/${filename}`
}

const mockPb = {
  collection: (name: string) => ({
    create: vi.fn(async (data: Record<string, unknown>) => {
      const id = `rec_${Math.random().toString(36).slice(2)}`
      const record = { id, collectionId: name, collectionName: name, ...data }
      getCollection(name).set(id, record)
      return record
    }),
    update: vi.fn(async (id: string, formData: FormData) => {
      const col = getCollection(name)
      const existing = col.get(id) ?? { id, collectionId: name, collectionName: name }
      const updates: Record<string, unknown> = {}
      formData.forEach((value, key) => {
        if (typeof value === 'object' && value !== null && 'name' in value && 'size' in value) {
          // Simulate PocketBase storing the filename (File-like object)
          updates[key] = (value as { name: string }).name ?? 'uploaded_file'
        } else if (typeof value === 'object' && value !== null && 'size' in value) {
          // Blob without name
          updates[key] = 'uploaded_file'
        } else {
          updates[key] = value
        }
      })
      const updated = { ...existing, ...updates }
      col.set(id, updated)
      return updated
    }),
  }),
  files: {
    getUrl: vi.fn((record: Record<string, unknown>, filename: string): string => {
      if (!filename) return ''
      return makeFileUrl(record, filename)
    }),
  },
}

vi.mock('./client', () => ({
  getPocketBase: () => mockPb,
}))

import { uploadFile, getFileUrl } from './storage'

// ---------------------------------------------------------------------------

describe('Property 4: File upload round-trip', () => {
  beforeEach(() => {
    store.clear()
    vi.clearAllMocks()
    // Re-attach the mock after clearAllMocks
    mockPb.files.getUrl.mockImplementation((record: Record<string, unknown>, filename: string): string => {
      if (!filename) return ''
      return makeFileUrl(record, filename)
    })
  })

  it(
    'for any file buffer uploaded to a record, getFileUrl returns a non-empty URL string',
    async () => {
      const collectionArb = fc.constantFrom(
        'transactions',
        'debts_loans',
        'deposits_investments',
        'insurance',
        'business_plans',
        'documents',
        'health_records',
      )
      const filenameArb = fc.stringMatching(/^[a-z0-9_-]{1,20}\.(pdf|png|jpg|txt)$/)
      const contentTypeArb = fc.constantFrom('application/pdf', 'image/png', 'image/jpeg', 'text/plain')
      const fileSizeArb = fc.integer({ min: 1, max: 1024 })

      await fc.assert(
        fc.asyncProperty(
          collectionArb,
          filenameArb,
          contentTypeArb,
          fileSizeArb,
          async (collection, filename, contentType, fileSize) => {
            // Create a record first so we have a valid recordId
            const col = mockPb.collection(collection)
            const record = await col.create({ user_id: 'user_abc', name: 'test' })
            const recordId = record.id as string

            // Build a File from random bytes
            const bytes = new Uint8Array(fileSize).fill(42)
            const blob = new Blob([bytes], { type: contentType })
            const file = new File([blob], filename, { type: contentType })

            // Upload
            const result = await uploadFile(collection, recordId, 'attachment_url', file, filename)

            expect(result.success).toBe(true)
            expect(result.url).toBeTruthy()
            expect(typeof result.url).toBe('string')
            expect((result.url as string).length).toBeGreaterThan(0)
          }
        ),
        { numRuns: 100 }
      )
    }
  )

  it('getFileUrl returns null for empty/null filename', () => {
    const record = { id: 'rec_1', collectionId: 'transactions', collectionName: 'transactions' }
    expect(getFileUrl(record, null)).toBeNull()
    expect(getFileUrl(record, undefined)).toBeNull()
    expect(getFileUrl(record, '')).toBeNull()
  })

  it('getFileUrl returns a non-empty string for a valid filename', () => {
    const record = { id: 'rec_1', collectionId: 'transactions', collectionName: 'transactions' }
    const url = getFileUrl(record, 'receipt.pdf')
    expect(url).toBeTruthy()
    expect(typeof url).toBe('string')
  })
})
