import { useState, useEffect, useCallback, useRef } from 'react'

interface CacheOptions {
  ttl?: number // Time to live in milliseconds
  key: string
}

interface CachedDataResult<T> {
  data: T | null
  loading: boolean
  error: Error | null
  refetch: () => Promise<void>
  invalidate: () => void
}

/**
 * Custom hook for data fetching with built-in caching
 * 
 * @param fetcher - Async function that fetches the data
 * @param options - Cache configuration
 * @returns Object with data, loading state, error, and utility functions
 * 
 * @example
 * const { data, loading, refetch } = useCachedData(
 *   () => getFamilyMembers(),
 *   { key: 'family-members', ttl: 120000 } // 2 minutes
 * )
 */
export function useCachedData<T>(
  fetcher: () => Promise<T>,
  options: CacheOptions
): CachedDataResult<T> {
  const { key, ttl = 60000 } = options // Default 1 minute TTL
  
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const fetcherRef = useRef(fetcher)
  const hasFetchedRef = useRef(false)

  // Update fetcher ref when it changes
  useEffect(() => {
    fetcherRef.current = fetcher
  }, [fetcher])

  const fetchData = useCallback(async (useCache = true) => {
    try {
      setLoading(true)
      setError(null)

      // Check cache first if enabled
      if (useCache) {
        const cached = sessionStorage.getItem(key)
        const cachedTime = sessionStorage.getItem(`${key}_time`)

        if (cached && cachedTime) {
          const age = Date.now() - parseInt(cachedTime)
          if (age < ttl) {
            // Cache is still valid
            setData(JSON.parse(cached))
            setLoading(false)
            return
          }
        }
      }

      // Fetch fresh data using the ref
      const result = await fetcherRef.current()

      // Cache the result
      sessionStorage.setItem(key, JSON.stringify(result))
      sessionStorage.setItem(`${key}_time`, Date.now().toString())

      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'))
      console.error(`Error fetching data for key "${key}":`, err)
    } finally {
      setLoading(false)
    }
  }, [key, ttl])

  // Invalidate cache and refetch
  const refetch = useCallback(async () => {
    sessionStorage.removeItem(key)
    sessionStorage.removeItem(`${key}_time`)
    await fetchData(false)
  }, [key, fetchData])

  // Invalidate cache without refetching
  const invalidate = useCallback(() => {
    sessionStorage.removeItem(key)
    sessionStorage.removeItem(`${key}_time`)
  }, [key])

  // Initial fetch - only run once
  useEffect(() => {
    if (!hasFetchedRef.current) {
      hasFetchedRef.current = true
      fetchData(true)
    }
  }, [fetchData])

  return { data, loading, error, refetch, invalidate }
}

/**
 * Invalidate multiple cache keys at once
 * 
 * @param keys - Array of cache keys to invalidate
 * 
 * @example
 * invalidateCaches(['family-members', 'transactions'])
 */
export function invalidateCaches(keys: string[]) {
  keys.forEach(key => {
    sessionStorage.removeItem(key)
    sessionStorage.removeItem(`${key}_time`)
  })
}

/**
 * Clear all cached data
 */
export function clearAllCaches() {
  const keys = Object.keys(sessionStorage)
  keys.forEach(key => {
    if (key.endsWith('_time') || !key.includes('_')) {
      sessionStorage.removeItem(key)
    }
  })
}
