# Design Document: Supabase to PocketBase Migration

## Overview

This migration replaces the Supabase backend (PostgreSQL + Auth + Storage + Edge Functions) with PocketBase — a self-hosted, single-binary backend built on SQLite. The application's features remain unchanged; only the data-access layer, authentication helpers, and environment configuration are replaced.

PocketBase is chosen because it:
- Ships as a single executable with zero external dependencies
- Provides built-in auth, file storage, real-time subscriptions, and an admin UI
- Has a TypeScript/JavaScript SDK (`pocketbase`) with a similar query API to Supabase
- Eliminates cloud vendor lock-in and hosting costs

---

## Architecture

```mermaid
graph TD
    subgraph "Next.js Application"
        A[Pages / Components] --> B[Server Actions\napp/actions/]
        A --> C[API Routes\napp/api/]
        B --> D[lib/pocketbase/client.ts\nSingleton PocketBase instance]
        C --> D
    end

    subgraph "PocketBase Server"
        D -->|HTTP REST + SDK| E[PocketBase\n:8090]
        E --> F[SQLite DB\npb_data/data.db]
        E --> G[File Storage\npb_data/storage/]
        E --> H[Admin UI\n/admin]
    end

    subgraph "Setup"
        I[scripts/setup-pocketbase.js] -->|Creates collections\nSeeds data\nSets rules| E
    end
```

**Key architectural changes:**
- `lib/supabase/` → replaced by `lib/pocketbase/`
- `createServerClient()` / `createClient()` → replaced by a single `getPocketBase()` singleton
- Supabase Auth → PocketBase built-in auth (`pb.authStore`)
- Supabase Storage buckets → PocketBase file fields on collection records
- Supabase RLS policies → PocketBase collection-level API rules
- Supabase Edge Functions (email triggers) → kept as Next.js API routes / server actions

---

## Components and Interfaces

### 1. `lib/pocketbase/client.ts` — Singleton Client

```typescript
import PocketBase from 'pocketbase'

let pb: PocketBase | null = null

export function getPocketBase(): PocketBase {
  if (!pb) {
    pb = new PocketBase(
      process.env.NEXT_PUBLIC_POCKETBASE_URL ?? 'http://127.0.0.1:8090'
    )
  }
  return pb
}
```

All server actions and API routes call `getPocketBase()` to get the shared instance. On the server side (Next.js Server Actions), a new instance per request is created to avoid session bleed between users.

### 2. `lib/pocketbase/auth.ts` — Auth Helpers

Exposes the same interface as the current Supabase auth helpers:

```typescript
export async function signIn(email: string, password: string)
export async function signUp(email: string, password: string, name: string)
export async function signOut()
export async function getUser()
export async function getSession()
```

Internally uses `pb.collection('users').authWithPassword(email, password)` and `pb.authStore`.

### 3. `lib/pocketbase/types.ts` — Type Definitions

Re-exports all existing types from `lib/supabase/database.types.ts` and adds PocketBase-specific base fields (`collectionId`, `collectionName`). This preserves all existing TypeScript types across the codebase.

### 4. `scripts/setup-pocketbase.js` — Migration Script

A Node.js script that:
1. Authenticates to PocketBase as admin
2. Creates all collections with correct field types and relations
3. Sets collection API rules
4. Seeds default data (roles, admin_roles)

### 5. Updated Server Actions (`app/actions/`)

Each action file is updated to replace `createServerClient()` with `getPocketBase()` and translate Supabase query syntax to PocketBase SDK calls.

---

## Data Models

### Collection Field Type Mapping

| Supabase Type | PocketBase Field Type |
|---|---|
| `UUID PRIMARY KEY` | Auto-generated `id` (PocketBase handles this) |
| `TEXT` | `text` |
| `DECIMAL / NUMERIC` | `number` |
| `BOOLEAN` | `bool` |
| `TIMESTAMPTZ` | `date` |
| `DATE` | `date` |
| `JSONB / JSON` | `json` |
| `TEXT[]` (array) | `json` |
| `UUID REFERENCES table(id)` | `relation` → target collection |
| `TEXT` (file URL) | `file` |
| `INET` | `text` |

### Complete Collection List

All 27 collections with their key fields:

| Collection | Key Fields | Relations |
|---|---|---|
| `users` | name, email, phone, dob, gender | — |
| `roles` | name, description | — |
| `user_roles` | status | users, roles |
| `role_section_access` | section | roles |
| `transactions` | name, amount, transaction_type, payment_mode, date, description, person | users |
| `debts_loans` | person, amount, interest, amount_due, start_date, due_date, transaction_type, status | users |
| `deposits_investments` | name, amount, investment_type, date, maturity_date, interest_rate, expected_returns, status | users |
| `insurance` | name, amount, insurance_type, date, coverage_period | users |
| `business_plans` | business_name, business_type, ownership_percentage, investment_amount, succession_plans | users |
| `health_records` | member_name, dob, gender, blood_group, medical_conditions, allergies, medications | users |
| `health_conditions` | condition_name, doctor_name, visit_date, description | health_records |
| `family_members` | member_name, contact_number | users |
| `family_documents` | document_title, document_category, document_date, description | family_members |
| `reminders` | reminder_name, category, start_date, frequency, notes | users |
| `digital_accounts` | account_name, account_id_no, password_phone, login_contact, description, date | users |
| `subscriptions` | subscription_name, provider, amount, billing_cycle, start_date, next_payment_date, auto_renewal | users |
| `documents` | title, description, document_type | users |
| `special_messages` | message, recipient_ids (json), is_for_all | users (sender) |
| `trustees` | name, email, relationship, phone, approval_type, status, invitation_token | users |
| `nominees` | name, email, relationship, phone, access_categories (json), status, invitation_token | users |
| `notifications` | title, message, type, data (json), is_read | users |
| `email_logs` | recipient, subject, type, status, provider, provider_response (json), data (json) | — |
| `affiliates` | referral_code, commission_rate, total_referrals, status, payment_details (json) | users |
| `affiliate_referrals` | referral_code, commission_amount, commission_status, order_value | affiliates, users |
| `affiliate_payouts` | amount, payout_method, payout_details (json), transaction_id, status | affiliates, users |
| `admin_roles` | name, description, permissions (json) | — |
| `admin_user_roles` | status, notes | users, admin_roles |
| `operations_tasks` | title, description, task_type, priority, status, due_date, notes | users (assigned_to, assigned_by, related_user) |
| `operations_activity_log` | action, entity_type, entity_id, old_values (json), new_values (json), ip_address | users (operator) |
| `user_tutorial_settings` | completed_tutorials (json), tutorial_preferences (json) | users |
| `requests` | title, amount, comment, status, transaction_type, details | users (user_id, recipient_id) |

### File Fields per Collection

| Collection | File Fields |
|---|---|
| `users` | government_id_url |
| `transactions` | attachment_url |
| `debts_loans` | attachment_url |
| `deposits_investments` | attachment_url |
| `insurance` | attachment_url |
| `business_plans` | attachment_url |
| `health_records` | attachment_url |
| `health_conditions` | attachment_url |
| `family_documents` | attachment_url |
| `digital_accounts` | government_id_url |
| `subscriptions` | attachment_url |
| `documents` | attachment_url |
| `special_messages` | attachment_url |
| `trustees` | profile_photo_url, government_id_url |
| `nominees` | profile_photo_url, government_id_url |
| `requests` | attachment_url |

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Auth round-trip

*For any* valid email/password pair used to register a user, signing in with those credentials should return a session containing the same user ID that was created during registration.

**Validates: Requirements 3.1, 3.2, 3.3**

---

### Property 2: Data CRUD round-trip

*For any* collection and any valid record object, creating a record then fetching it by ID should return an object with equivalent field values.

**Validates: Requirements 4.1, 4.2**

---

### Property 3: Filter correctness

*For any* collection with multiple records and any filter predicate (e.g. `user_id = X`), all records returned by a filtered query should satisfy the predicate, and no records that satisfy the predicate should be missing from the result.

**Validates: Requirements 4.5**

---

### Property 4: File upload round-trip

*For any* record with a file field, uploading a file during create/update and then calling `pb.files.getUrl(record, filename)` should return a non-empty URL string.

**Validates: Requirements 5.1, 5.2**

---

### Property 5: Access rule enforcement

*For any* user-owned collection, a request authenticated as user A should not be able to read, update, or delete records owned by user B.

**Validates: Requirements 6.1, 6.3**

---

### Property 6: Collection schema completeness

*For any* collection name in the required list (Requirement 2.1), querying `pb.collections.getOne(name)` after running the migration script should succeed without error.

**Validates: Requirements 2.1, 2.7**

---

### Property 7: Notification persistence

*For any* notification created for a user, fetching that user's notifications should include the created notification with matching title, message, and type.

**Validates: Requirements 8.1, 8.2**

---

## Error Handling

| Scenario | Handling |
|---|---|
| PocketBase server unreachable | `getPocketBase()` returns client; first SDK call throws `ClientResponseError`; server actions catch and return `{ success: false, error: message }` |
| Auth failure (wrong password) | `pb.collection('users').authWithPassword` throws; auth helper returns `{ success: false, error: 'Invalid credentials' }` |
| Record not found | `pb.collection(...).getOne(id)` throws 404; action returns `null` or structured error |
| Access rule violation | SDK throws 403; action surfaces as `{ success: false, error: 'Unauthorized' }` |
| File too large | PocketBase returns 400; upload action returns `{ success: false, error: 'File too large' }` |
| Migration script — collection already exists | Script catches the conflict error, logs a warning, and continues |

All server actions follow the pattern:
```typescript
try {
  const pb = getPocketBase()
  // ... operation
  return { success: true, data }
} catch (e: any) {
  return { success: false, error: e.message ?? 'Unknown error' }
}
```

---

## Testing Strategy

### Unit Tests (Vitest)

- Test each auth helper function with a mock PocketBase instance
- Test filter string builder utilities
- Test file URL construction helpers
- Test type mapping between Supabase types and PocketBase record shapes

### Property-Based Tests (fast-check)

Each correctness property above is implemented as a property-based test using [fast-check](https://github.com/dubzzz/fast-check) with a minimum of 100 iterations per property.

**Test tag format:** `Feature: supabase-to-pocketbase-migration, Property N: <property_text>`

- **Property 1** — Generate random email/password pairs, register, sign in, assert matching user ID
- **Property 2** — Generate random record objects per collection schema, create, fetch, assert field equality
- **Property 3** — Generate collections with random records, apply random filters, assert all results satisfy predicate
- **Property 4** — Generate random file buffers, upload to a record, assert URL is non-empty string
- **Property 5** — Generate two users and records owned by user A, attempt access as user B, assert 403
- **Property 6** — After migration script runs, assert all 31 collection names resolve without error
- **Property 7** — Generate random notification payloads, create, fetch, assert presence and field match

PocketBase will be run in a test mode pointing to a temporary `pb_data_test/` directory that is wiped between test runs.
