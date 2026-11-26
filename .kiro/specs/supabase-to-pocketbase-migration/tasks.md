# Implementation Plan: Supabase to PocketBase Migration

## Overview

Replace the Supabase backend with PocketBase across the entire Legacy Keeper codebase. Tasks proceed in dependency order: environment → client → auth → data layer → actions → cleanup → tests.

## Tasks

- [x] 1. Environment setup and PocketBase dependency
  - Add `pocketbase` to `package.json` dependencies
  - Remove `@supabase/supabase-js`, `@supabase/ssr` from `package.json`
  - Add `NEXT_PUBLIC_POCKETBASE_URL`, `POCKETBASE_ADMIN_EMAIL`, `POCKETBASE_ADMIN_PASSWORD` to `.env.local` and create `.env.local.example`
  - Remove `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from `.env.local`
  - _Requirements: 7.1, 7.2, 7.4, 9.3, 9.4_

- [ ] 2. PocketBase client and type layer
  - [x] 2.1 Create `lib/pocketbase/client.ts` with `getPocketBase()` singleton factory that reads `NEXT_PUBLIC_POCKETBASE_URL` and defaults to `http://127.0.0.1:8090`
    - _Requirements: 4.6, 7.1, 7.3_
  - [x] 2.2 Create `lib/pocketbase/types.ts` that re-exports all types from `lib/supabase/database.types.ts` and adds PocketBase base fields (`id`, `collectionId`, `collectionName`, `created`, `updated`)
    - _Requirements: 4.7_
  - [x] 2.3 Write unit tests for `getPocketBase()` — assert default URL when env var is unset, assert custom URL when env var is set
    - _Requirements: 7.3_
  - [x] 2.4 Write property test for Property 6: Collection schema completeness
    - **Property 6: Collection schema completeness**
    - **Validates: Requirements 2.1, 2.7**
    - After migration script runs, for every collection name in the required list, `pb.collections.getOne(name)` should succeed
    - _Requirements: 2.1_

- [x] 3. PocketBase migration script
  - [x] 3.1 Create `scripts/setup-pocketbase.js` — authenticate as admin using env vars
    - _Requirements: 1.3, 1.4_
  - [x] 3.2 Add collection creation for core user/role collections: `users`, `roles`, `user_roles`, `role_section_access`
    - Include all fields, relation fields, and file fields per design data model table
    - Set API rules: list/view `@request.auth.id = user_id`, create `@request.auth.id != ""`, update/delete `@request.auth.id = user_id`
    - _Requirements: 2.1, 2.2, 6.1, 6.2, 6.3_
  - [x] 3.3 Add collection creation for financial collections: `transactions`, `debts_loans`, `deposits_investments`, `insurance`, `business_plans`, `requests`
    - Include file fields (`attachment_url`) as PocketBase `file` type
    - _Requirements: 2.1, 2.5_
  - [x] 3.4 Add collection creation for personal data collections: `health_records`, `health_conditions`, `family_members`, `family_documents`, `reminders`, `digital_accounts`, `subscriptions`, `documents`, `special_messages`
    - _Requirements: 2.1, 2.5_
  - [x] 3.5 Add collection creation for trust/nominee collections: `trustees`, `nominees`
    - Include `invitation_token`, `invitation_sent_at`, `invitation_responded_at` fields
    - _Requirements: 2.1_
  - [x] 3.6 Add collection creation for admin/operations collections: `notifications`, `email_logs`, `affiliates`, `affiliate_referrals`, `affiliate_payouts`, `admin_roles`, `admin_user_roles`, `operations_tasks`, `operations_activity_log`, `user_tutorial_settings`
    - Set admin-only rules (empty string) for `email_logs`, `operations_activity_log`, `admin_roles`
    - _Requirements: 2.1, 6.4_
  - [x] 3.7 Add default data seeding: insert default `roles` rows (`user`, `nominee`, `trustee`) and `admin_roles` rows (`Super Admin`, `Operations Manager`, `Affiliate Manager`, `Support Agent`, `Content Moderator`)
    - _Requirements: 2.6_
  - [x] 3.8 Add idempotency guard: wrap each collection creation in try/catch; log warning and continue if collection already exists
    - _Requirements: 2.7, 1.5_

- [x] 4. Checkpoint — Run migration script and verify all collections exist
  - Run `node scripts/setup-pocketbase.js` against a local PocketBase instance
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Authentication layer
  - [x] 5.1 Create `lib/pocketbase/auth.ts` implementing `signIn`, `signUp`, `signOut`, `getUser`, `getSession`
    - `signIn`: calls `pb.collection('users').authWithPassword(email, password)`
    - `signUp`: calls `pb.collection('users').create({...})` then `authWithPassword`
    - `signOut`: calls `pb.authStore.clear()`
    - `getUser`: returns `pb.authStore.model` or `null`
    - `getSession`: returns `{ user: pb.authStore.model, access_token: pb.authStore.token }` or `null`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_
  - [x] 5.2 Update `app/actions/auth-actions.ts` to use `lib/pocketbase/auth.ts` instead of `createServerClient()`
    - Replace `supabase.auth.signInWithPassword` with `signIn`
    - Replace `supabase.auth.signOut` with `signOut`
    - _Requirements: 3.1, 3.4_
  - [x] 5.3 Update `app/actions/auth.ts` and any other auth-related server actions/API routes to use PocketBase auth
    - _Requirements: 3.6_
  - [x] 5.4 Write unit tests for auth helpers — assert `signOut` clears authStore, assert `getUser` returns null when not authenticated, assert `signIn` returns structured error on failure
    - _Requirements: 3.4, 3.6, 3.7_
  - [x] 5.5 Write property test for Property 1: Auth round-trip
    - **Property 1: Auth round-trip**
    - **Validates: Requirements 3.1, 3.2, 3.3**
    - For any valid email/password pair, register then sign in should return session with matching user ID
    - _Requirements: 3.1, 3.2_

- [x] 6. Core data access layer — financial actions
  - [x] 6.1 Update `app/actions/transactions.ts` — replace `supabase.from('transactions')` calls with `pb.collection('transactions')` equivalents; translate `.eq()` filters to PocketBase filter strings
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_
  - [x] 6.2 Update `app/actions/debts-loans.ts` — replace Supabase calls with PocketBase SDK
    - _Requirements: 4.1–4.5_
  - [x] 6.3 Update `app/actions/deposits-investments.ts`
    - _Requirements: 4.1–4.5_
  - [x] 6.4 Update `app/actions/insurance.ts`
    - _Requirements: 4.1–4.5_
  - [x] 6.5 Update `app/actions/business-plans.ts`
    - _Requirements: 4.1–4.5_
  - [x] 6.6 Write property test for Property 2: CRUD round-trip (covers create, read, update, delete)
    - **Property 2: Data CRUD round-trip**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4**
    - For any collection and valid record, create → fetch by ID → update a field → fetch again → delete → fetch should return 404
    - _Requirements: 4.1–4.4_
  - [x] 6.7 Write property test for Property 3: Filter correctness
    - **Property 3: Filter correctness**
    - **Validates: Requirements 4.5**
    - For any collection with multiple records and a filter predicate, all returned records satisfy the predicate
    - _Requirements: 4.5_

- [x] 7. Core data access layer — personal data actions
  - [x] 7.1 Update `app/actions/health-records.ts` and `app/actions/health-conditions.ts`
    - _Requirements: 4.1–4.5_
  - [x] 7.2 Update `app/actions/family-vaults.ts`
    - _Requirements: 4.1–4.5_
  - [x] 7.3 Update `app/actions/reminders.ts`
    - _Requirements: 4.1–4.5_
  - [x] 7.4 Update `app/actions/digital-accounts.ts`
    - _Requirements: 4.1–4.5_
  - [x] 7.5 Update `app/actions/documents.ts`
    - _Requirements: 4.1–4.5_
  - [x] 7.6 Update `app/actions/special-messages.ts`
    - _Requirements: 4.1–4.5_

- [x] 8. Trust/nominee actions
  - [x] 8.1 Update `app/actions/trustees.ts` — replace Supabase calls; preserve invitation token logic
    - _Requirements: 4.1–4.5_
  - [x] 8.2 Update `app/actions/nominees.ts` and `app/actions/nominee-onboarding.ts`
    - _Requirements: 4.1–4.5_
  - [x] 8.3 Update `app/actions/user-roles.ts`
    - _Requirements: 4.1–4.5_

- [x] 9. File storage migration
  - [x] 9.1 Create `lib/pocketbase/storage.ts` with `uploadFile(collection, recordId, fieldName, file)` and `getFileUrl(record, filename)` helpers
    - `uploadFile`: builds `FormData`, calls `pb.collection(collection).update(recordId, formData)`
    - `getFileUrl`: calls `pb.files.getUrl(record, filename)`
    - Returns `null` when filename is empty/null
    - _Requirements: 5.1, 5.2, 5.4_
  - [x] 9.2 Update `app/actions/upload.ts` and `app/actions/storage.ts` to use `lib/pocketbase/storage.ts`
    - Remove all Supabase Storage `upload`, `getPublicUrl`, `remove` calls
    - _Requirements: 5.3_
  - [x] 9.3 Update all bucket-creation actions (`app/actions/create-*-bucket.ts`) — these become no-ops or are removed since PocketBase handles storage natively
    - _Requirements: 5.3, 9.1_
  - [x] 9.4 Write property test for Property 4: File upload round-trip
    - **Property 4: File upload round-trip**
    - **Validates: Requirements 5.1, 5.2**
    - For any file buffer uploaded to a record, `getFileUrl` returns a non-empty URL string
    - _Requirements: 5.1, 5.2_

- [x] 10. Notifications and real-time
  - [x] 10.1 Update `app/actions/notifications.ts` — replace all Supabase calls with PocketBase equivalents
    - `getNotifications`: `pb.collection('notifications').getFullList({ filter: 'user_id = "x"', sort: '-created' })`
    - `markAllNotificationsRead`: `pb.collection('notifications').update(id, { is_read: true })` for each
    - `deleteNotification`: `pb.collection('notifications').delete(id)`
    - _Requirements: 8.1, 8.2, 8.3_
  - [x] 10.2 Add real-time subscription helper in `lib/pocketbase/realtime.ts` using `pb.collection('notifications').subscribe('*', callback)`
    - _Requirements: 8.4_
  - [x] 10.3 Write property test for Property 7: Notification persistence
    - **Property 7: Notification persistence**
    - **Validates: Requirements 8.1, 8.2**
    - For any notification payload created for a user, fetching that user's notifications includes the created notification with matching fields
    - _Requirements: 8.2_

- [x] 11. Access control property test
  - [x] 11.1 Write property test for Property 5: Access rule enforcement
    - **Property 5: Access rule enforcement**
    - **Validates: Requirements 6.1, 6.3**
    - For any user-owned collection, a request authenticated as user A cannot read/update/delete records owned by user B
    - _Requirements: 6.1, 6.3_

- [x] 12. Remaining API routes and server actions
  - [x] 12.1 Update all API routes under `app/api/` that use `createServerClient()` — replace with `getPocketBase()`
    - Covers: `invitations`, `requests`, `trustee-nominee-requests`, `trustee-onboarding`, `nominee-request-action`, `user-id-by-email`, `set-role`, `add-nominee-role`, `tutorial`, `wills`, `admin`
    - _Requirements: 4.1–4.5_
  - [x] 12.2 Update `app/auth/` pages (callback, forgot-password, reset-password) to use PocketBase auth flows
    - _Requirements: 3.1–3.7_
  - [x] 12.3 Update `middleware.ts` to check PocketBase `authStore` token from cookies instead of Supabase session
    - _Requirements: 3.5_

- [x] 13. Checkpoint — Ensure all tests pass
  - Run `npx vitest --run` and verify all unit and property tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [-] 14. Cleanup — Remove Supabase
  - [x] 14.1 Delete `lib/supabase/` directory after confirming all modules are replaced
    - _Requirements: 9.2_
  - [x] 14.2 Run `npx tsc --noEmit` and fix any TypeScript errors introduced by the migration
    - _Requirements: 9.5_
  - [x] 14.3 Search codebase for any remaining `@supabase` imports and remove them
    - _Requirements: 9.1_
  - [x] 14.4 Run `npm install` / `pnpm install` to update lockfile after dependency changes
    - _Requirements: 9.3, 9.4_

- [x] 15. Final checkpoint — Full validation
  - Run `npx vitest --run` — all tests must pass
  - Run `npx tsc --noEmit` — zero type errors
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- All test tasks are required (comprehensive from start)
- Each property test references a specific property from the design document
- PocketBase must be running locally on port 8090 before executing tasks 4+
- The migration script (`scripts/setup-pocketbase.js`) must be run once before the application starts
- PocketBase Admin UI is available at `http://127.0.0.1:8090/_/` for manual inspection
