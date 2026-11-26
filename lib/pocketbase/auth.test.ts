import { describe, it, expect, vi, beforeEach } from 'vitest'

// ---------------------------------------------------------------------------
// Minimal PocketBase mock
// ---------------------------------------------------------------------------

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

const mockAuthWithPassword = vi.fn()
const mockCreate = vi.fn()

const mockPb = {
  authStore: mockAuthStore,
  collection: vi.fn(() => ({
    authWithPassword: mockAuthWithPassword,
    create: mockCreate,
  })),
}

vi.mock('./client', () => ({
  getPocketBase: () => mockPb,
}))

// Import after mock is set up
import { signIn, signUp, signOut, getUser, getSession } from './auth'

// ---------------------------------------------------------------------------

describe('auth helpers', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockAuthStore.isValid = false
    mockAuthStore.model = null
    mockAuthStore.token = ''
  })

  // -------------------------------------------------------------------------
  // getUser
  // -------------------------------------------------------------------------

  it('getUser returns null when not authenticated', () => {
    mockAuthStore.isValid = false
    mockAuthStore.model = null
    expect(getUser()).toBeNull()
  })

  it('getUser returns the model when authenticated', () => {
    const fakeUser = { id: 'user1', email: 'a@b.com' }
    mockAuthStore.isValid = true
    mockAuthStore.model = fakeUser
    expect(getUser()).toEqual(fakeUser)
  })

  // -------------------------------------------------------------------------
  // getSession
  // -------------------------------------------------------------------------

  it('getSession returns null when not authenticated', () => {
    mockAuthStore.isValid = false
    expect(getSession()).toBeNull()
  })

  it('getSession returns user and access_token when authenticated', () => {
    const fakeUser = { id: 'user1', email: 'a@b.com' }
    mockAuthStore.isValid = true
    mockAuthStore.model = fakeUser
    mockAuthStore.token = 'tok123'
    const session = getSession()
    expect(session).not.toBeNull()
    expect(session!.user).toEqual(fakeUser)
    expect(session!.access_token).toBe('tok123')
  })

  // -------------------------------------------------------------------------
  // signOut
  // -------------------------------------------------------------------------

  it('signOut clears the authStore', async () => {
    mockAuthStore.isValid = true
    mockAuthStore.model = { id: 'user1', email: 'a@b.com' }
    mockAuthStore.token = 'tok123'

    await signOut()

    expect(mockAuthStore.clear).toHaveBeenCalledOnce()
    expect(mockAuthStore.isValid).toBe(false)
    expect(mockAuthStore.model).toBeNull()
    expect(mockAuthStore.token).toBe('')
  })

  // -------------------------------------------------------------------------
  // signIn
  // -------------------------------------------------------------------------

  it('signIn returns structured error on failure', async () => {
    mockAuthWithPassword.mockRejectedValueOnce(new Error('Invalid credentials'))

    const result = await signIn('bad@email.com', 'wrongpass')

    expect(result.success).toBe(false)
    expect(result.error).toBe('Invalid credentials')
    expect(result.user).toBeUndefined()
  })

  it('signIn returns success with user and session on valid credentials', async () => {
    const fakeRecord = { id: 'user1', email: 'a@b.com', name: 'Alice' }
    mockAuthWithPassword.mockResolvedValueOnce({ record: fakeRecord })
    mockAuthStore.token = 'tok-abc'

    const result = await signIn('a@b.com', 'password123')

    expect(result.success).toBe(true)
    expect(result.user?.id).toBe('user1')
    expect(result.session?.access_token).toBe('tok-abc')
  })

  // -------------------------------------------------------------------------
  // signUp
  // -------------------------------------------------------------------------

  it('signUp returns structured error when create fails', async () => {
    mockCreate.mockRejectedValueOnce(new Error('Email already exists'))

    const result = await signUp('dup@email.com', 'pass', 'Bob')

    expect(result.success).toBe(false)
    expect(result.error).toBe('Email already exists')
  })

  it('signUp creates user then signs in', async () => {
    const fakeRecord = { id: 'user2', email: 'new@email.com', name: 'Carol' }
    mockCreate.mockResolvedValueOnce(fakeRecord)
    mockAuthWithPassword.mockResolvedValueOnce({ record: fakeRecord })
    mockAuthStore.token = 'tok-new'

    const result = await signUp('new@email.com', 'pass123', 'Carol')

    expect(mockCreate).toHaveBeenCalledOnce()
    expect(result.success).toBe(true)
    expect(result.user?.id).toBe('user2')
  })
})
