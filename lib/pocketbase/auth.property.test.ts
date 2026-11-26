/**
 * Feature: supabase-to-pocketbase-migration
 * Property 1: Auth round-trip
 *
 * For any valid email/password pair, registering a user then signing in with
 * those same credentials should return a session whose user ID matches the ID
 * returned during registration.
 *
 * Validates: Requirements 3.1, 3.2, 3.3
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import * as fc from 'fast-check'

// ---------------------------------------------------------------------------
// Mock PocketBase so the property test runs without a live server
// ---------------------------------------------------------------------------

// Simulated in-memory user store
const userStore: Record<string, { id: string; email: string; password: string; name: string }> = {}

const mockAuthStore = {
  isValid: false,
  model: null as Record<string, unknown> | null,
  token: '',
  clear: vi.fn(() => {
    mockAuthStore.isValid = false
    mockAuthStore.model = null
    mockAuthStore.token = ''
  }),
}

vi.mock('./client', () => ({
  getPocketBase: () => ({
    authStore: mockAuthStore,
    collection: (name: string) => {
      if (name !== 'users') throw new Error(`Unknown collection: ${name}`)
      return {
        create: vi.fn(async (data: { email: string; password: string; name: string }) => {
          // Reject duplicate emails
          const exists = Object.values(userStore).some(u => u.email === data.email)
          if (exists) throw new Error('Email already exists')
          const id = `user_${Math.random().toString(36).slice(2)}`
          userStore[id] = { id, email: data.email, password: data.password, name: data.name }
          return { id, ...data }
        }),
        authWithPassword: vi.fn(async (email: string, password: string) => {
          const user = Object.values(userStore).find(
            u => u.email === email && u.password === password
          )
          if (!user) throw new Error('Invalid credentials')
          mockAuthStore.isValid = true
          mockAuthStore.model = { id: user.id, email: user.email, name: user.name }
          mockAuthStore.token = `token_${user.id}`
          return { record: mockAuthStore.model }
        }),
      }
    },
  }),
}))

import { signUp, signIn } from './auth'

// ---------------------------------------------------------------------------

describe('Property 1: Auth round-trip', () => {
  beforeEach(() => {
    // Clear user store and auth state between runs
    Object.keys(userStore).forEach(k => delete userStore[k])
    mockAuthStore.isValid = false
    mockAuthStore.model = null
    mockAuthStore.token = ''
    vi.clearAllMocks()
  })

  it(
    'for any valid email/password pair, register then sign in returns session with matching user ID',
    async () => {
      // Arbitraries: generate valid-looking email/password/name combos
      const emailArb = fc
        .tuple(
          fc.stringMatching(/^[a-z]{3,8}$/),
          fc.stringMatching(/^[a-z]{3,8}$/)
        )
        .map(([local, domain]) => `${local}@${domain}.com`)

      const passwordArb = fc.string({ minLength: 8, maxLength: 20 })
      const nameArb = fc.string({ minLength: 2, maxLength: 30 })

      await fc.assert(
        fc.asyncProperty(emailArb, passwordArb, nameArb, async (email, password, name) => {
          // Reset store for each iteration so emails don't collide
          Object.keys(userStore).forEach(k => delete userStore[k])
          mockAuthStore.isValid = false
          mockAuthStore.model = null
          mockAuthStore.token = ''

          // Register
          const registerResult = await signUp(email, password, name)
          expect(registerResult.success).toBe(true)
          const registeredId = registerResult.user?.id
          expect(registeredId).toBeTruthy()

          // Sign out to clear state
          mockAuthStore.isValid = false
          mockAuthStore.model = null
          mockAuthStore.token = ''

          // Sign in
          const signInResult = await signIn(email, password)
          expect(signInResult.success).toBe(true)
          expect(signInResult.session).not.toBeNull()

          // The user ID from sign-in must match the one from registration
          expect(signInResult.user?.id).toBe(registeredId)
          expect(signInResult.session?.access_token).toBeTruthy()
        }),
        { numRuns: 100 }
      )
    }
  )
})
