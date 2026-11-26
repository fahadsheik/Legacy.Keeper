import { createBrowserClient } from '@supabase/ssr'

/**
 * Creates a Supabase client for use in Client Components.
 * 
 * This client automatically handles cookie-based authentication in the browser
 * and provides access to the Supabase database, storage, and auth APIs.
 * 
 * @returns SupabaseClient - Configured Supabase client for browser use
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
