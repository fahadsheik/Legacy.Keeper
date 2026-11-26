/**
 * Feature: supabase-to-pocketbase-migration
 * Property 6: Collection schema completeness
 * Validates: Requirements 2.1, 2.7
 *
 * For every collection name in the required list, pb.collections.getOne(name)
 * should succeed after the migration script has run.
 *
 * Prerequisites: PocketBase must be running at NEXT_PUBLIC_POCKETBASE_URL
 * (defaults to http://127.0.0.1:8090) with the migration script already applied.
 */

import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import PocketBase from 'pocketbase'

// All required collection names from Requirement 2.1
const REQUIRED_COLLECTIONS = [
  'users',
  'roles',
  'user_roles',
  'role_section_access',
  'transactions',
  'debts_loans',
  'deposits_investments',
  'insurance',
  'business_plans',
  'health_records',
  'health_conditions',
  'family_members',
  'family_documents',
  'reminders',
  'digital_accounts',
  'subscriptions',
  'documents',
  'special_messages',
  'trustees',
  'nominees',
  'notifications',
  'email_logs',
  'affiliates',
  'affiliate_referrals',
  'affiliate_payouts',
  'admin_roles',
  'admin_user_roles',
  'operations_tasks',
  'operations_activity_log',
  'user_tutorial_settings',
  'requests',
] as const

describe('Property 6: Collection schema completeness', () => {
  // Requires a live PocketBase instance with migration script applied.
  // Run: node scripts/setup-pocketbase.js, then re-enable this test.
  it.skip(
    'for every required collection name, pb.collections.getOne(name) succeeds after migration',
    { timeout: 30000 },
    async () => {
      const pb = new PocketBase(
        process.env.NEXT_PUBLIC_POCKETBASE_URL ?? 'http://127.0.0.1:8090'
      )

      // Authenticate as admin to access collection metadata
      await pb.admins.authWithPassword(
        process.env.POCKETBASE_ADMIN_EMAIL ?? 'admin@test.com',
        process.env.POCKETBASE_ADMIN_PASSWORD ?? 'admin123456'
      )

      // Property: for any name drawn from the required list, getOne succeeds
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(...REQUIRED_COLLECTIONS),
          async (collectionName) => {
            const collection = await pb.collections.getOne(collectionName)
            expect(collection).toBeDefined()
            expect(collection.name).toBe(collectionName)
          }
        ),
        { numRuns: REQUIRED_COLLECTIONS.length }
      )
    }
  )
})
