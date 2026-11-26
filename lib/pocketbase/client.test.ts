import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

// We re-import the module fresh in each test to reset the singleton state
// and control the NEXT_PUBLIC_POCKETBASE_URL env var.

describe('getPocketBase()', () => {
  beforeEach(() => {
    vi.resetModules()
    // Simulate client-side environment so the singleton branch is exercised
    vi.stubGlobal('window', {})
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    delete process.env.NEXT_PUBLIC_POCKETBASE_URL
  })

  it('defaults to http://127.0.0.1:8090 when env var is not set', async () => {
    delete process.env.NEXT_PUBLIC_POCKETBASE_URL
    const { getPocketBase } = await import('./client')
    const pb = getPocketBase()
    expect(pb.baseUrl).toBe('http://127.0.0.1:8090')
  })

  it('uses NEXT_PUBLIC_POCKETBASE_URL when set', async () => {
    process.env.NEXT_PUBLIC_POCKETBASE_URL = 'http://custom-host:9000'
    const { getPocketBase } = await import('./client')
    const pb = getPocketBase()
    expect(pb.baseUrl).toBe('http://custom-host:9000')
  })

  it('returns the same instance on repeated calls (singleton on client)', async () => {
    const { getPocketBase } = await import('./client')
    const pb1 = getPocketBase()
    const pb2 = getPocketBase()
    expect(pb1).toBe(pb2)
  })

  it('returns a new instance per call on the server side', async () => {
    vi.unstubAllGlobals() // remove window → server environment
    const { getPocketBase } = await import('./client')
    const pb1 = getPocketBase()
    const pb2 = getPocketBase()
    expect(pb1).not.toBe(pb2)
  })
})
