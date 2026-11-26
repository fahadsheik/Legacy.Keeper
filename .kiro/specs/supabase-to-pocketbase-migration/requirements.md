# Requirements Document

## Introduction

This feature migrates the Legacy Keeper application's backend database from Supabase (PostgreSQL + Auth + Storage) to PocketBase — a self-hosted, single-file backend. The migration covers all database collections (tables), authentication, file storage references, and the application's data-access layer. No application features are added or removed; the goal is a like-for-like replacement of the data layer.

## Glossary

- **Supabase**: The current hosted backend providing PostgreSQL, Auth, Storage, and Edge Functions.
- **PocketBase**: The target self-hosted backend providing SQLite-based collections, built-in auth, and file storage.
- **Collection**: PocketBase's equivalent of a database table.
- **PocketBase_Client**: The JavaScript/TypeScript SDK (`pocketbase`) used to communicate with the PocketBase server.
- **Auth_Provider**: The component responsible for user authentication (sign-up, sign-in, session management).
- **Data_Access_Layer**: The set of TypeScript modules in `lib/` that query the database.
- **Migration_Script**: A Node.js script that creates all PocketBase collections and seeds default data.
- **Schema**: The full set of collections, fields, relations, and indexes that define the database structure.
- **RLS**: Row-Level Security — Supabase's per-row access control, replaced by PocketBase collection-level rules.
- **Storage**: File/attachment storage (currently Supabase Storage buckets, replaced by PocketBase file fields).

---

## Requirements

### Requirement 1: PocketBase Server Setup

**User Story:** As a developer, I want a PocketBase server configured for the project, so that the application has a working self-hosted backend to connect to.

#### Acceptance Criteria

1. THE Migration_Script SHALL download and configure a PocketBase binary (or Docker image) suitable for the host OS.
2. WHEN the PocketBase server starts, THE Migration_Script SHALL apply all collection schemas before the application connects.
3. THE Migration_Script SHALL create a PocketBase superuser (admin) account using credentials from environment variables.
4. THE Migration_Script SHALL be executable with a single command (`node scripts/setup-pocketbase.js`).
5. IF the PocketBase server is already running, THEN THE Migration_Script SHALL skip binary setup and proceed to schema creation.

---

### Requirement 2: Collection Schema Migration

**User Story:** As a developer, I want all Supabase tables recreated as PocketBase collections with equivalent fields and relations, so that no data model is lost.

#### Acceptance Criteria

1. THE Migration_Script SHALL create a PocketBase collection for every Supabase table listed in the Glossary below:
   - `users`, `roles`, `user_roles`, `role_section_access`
   - `transactions`, `debts_loans`, `deposits_investments`
   - `insurance`, `business_plans`, `health_records`, `health_conditions`
   - `family_members`, `family_documents`
   - `reminders`, `digital_accounts`, `subscriptions`, `documents`
   - `special_messages`, `trustees`, `nominees`
   - `notifications`, `email_logs`
   - `affiliates`, `affiliate_referrals`, `affiliate_payouts`
   - `admin_roles`, `admin_user_roles`, `operations_tasks`, `operations_activity_log`
   - `user_tutorial_settings`, `requests`
2. WHEN a Supabase column has a foreign key reference, THE Migration_Script SHALL create a PocketBase relation field pointing to the correct collection.
3. WHEN a Supabase column stores a JSON/JSONB value, THE Migration_Script SHALL map it to a PocketBase `json` field.
4. WHEN a Supabase column stores an array (e.g. `access_categories TEXT[]`), THE Migration_Script SHALL map it to a PocketBase `json` field.
5. WHEN a Supabase column stores a file URL (`attachment_url`, `government_id_url`, etc.), THE Migration_Script SHALL replace it with a PocketBase `file` field.
6. THE Migration_Script SHALL seed default data (roles, admin_roles) equivalent to the `INSERT … ON CONFLICT DO NOTHING` statements in the original migrations.
7. WHEN a collection already exists in PocketBase, THE Migration_Script SHALL skip creation and log a warning rather than failing.

---

### Requirement 3: Authentication Migration

**User Story:** As a developer, I want the application's authentication to use PocketBase's built-in auth, so that users can register, log in, and manage sessions without Supabase Auth.

#### Acceptance Criteria

1. THE Auth_Provider SHALL use PocketBase's `authWithPassword` method for email/password sign-in.
2. THE Auth_Provider SHALL use PocketBase's `create` method on the `users` collection for user registration.
3. WHEN a user registers, THE Auth_Provider SHALL store the user record in the PocketBase `users` collection with the same fields as the current Supabase `users` table.
4. WHEN a user signs out, THE Auth_Provider SHALL call `pb.authStore.clear()` to invalidate the local session.
5. WHEN the application loads, THE Auth_Provider SHALL restore the session from PocketBase's `authStore` if a valid token exists.
6. THE Auth_Provider SHALL expose the same interface (`getUser`, `getSession`, `signIn`, `signOut`, `signUp`) as the current Supabase auth helpers so that no calling code outside `lib/` needs to change.
7. IF authentication fails, THEN THE Auth_Provider SHALL return a structured error object with a `message` field.

---

### Requirement 4: Data Access Layer Replacement

**User Story:** As a developer, I want all Supabase query calls replaced with PocketBase SDK calls, so that the application reads and writes data through PocketBase.

#### Acceptance Criteria

1. THE Data_Access_Layer SHALL replace all `supabase.from(table).select(...)` calls with equivalent `pb.collection(collection).getList(...)` or `pb.collection(collection).getFullList(...)` calls.
2. THE Data_Access_Layer SHALL replace all `supabase.from(table).insert(...)` calls with `pb.collection(collection).create(...)` calls.
3. THE Data_Access_Layer SHALL replace all `supabase.from(table).update(...)` calls with `pb.collection(collection).update(...)` calls.
4. THE Data_Access_Layer SHALL replace all `supabase.from(table).delete(...)` calls with `pb.collection(collection).delete(...)` calls.
5. WHEN a Supabase query uses `.eq()`, `.in()`, `.gte()`, `.lte()`, or `.like()` filters, THE Data_Access_Layer SHALL translate them to PocketBase filter strings (e.g. `filter: 'user_id = "x"'`).
6. THE Data_Access_Layer SHALL export a singleton `PocketBase_Client` instance from `lib/pocketbase/client.ts` used by all modules.
7. THE Data_Access_Layer SHALL preserve all existing TypeScript types defined in `
lib/supabase/database.types.ts` by re-exporting them from `lib/pocketbase/types.ts`.

---

### Requirement 5: File Storage Migration

**User Story:** As a developer, I want file uploads and retrievals to use PocketBase's built-in file storage, so that attachments and profile photos are stored without Supabase Storage.

#### Acceptance Criteria

1. WHEN a user uploads a file, THE Data_Access_Layer SHALL use PocketBase's `FormData`-based `create` or `update` call to attach the file to the correct collection record.
2. WHEN the application needs to display a file, THE Data_Access_Layer SHALL construct the file URL using `pb.files.getUrl(record, filename)`.
3. THE Data_Access_Layer SHALL replace all Supabase Storage `upload`, `getPublicUrl`, and `remove` calls with PocketBase equivalents.
4. WHEN a file field is empty, THE Data_Access_Layer SHALL return `null` rather than throwing an error.

---

### Requirement 6: Access Control Rules

**User Story:** As a developer, I want PocketBase collection rules to enforce the same access control as Supabase RLS policies, so that users can only access their own data.

#### Acceptance Criteria

1. THE Migration_Script SHALL set PocketBase list/view rules on user-owned collections to `@request.auth.id = user_id` (equivalent to Supabase `auth.uid() = user_id`).
2. THE Migration_Script SHALL set PocketBase create rules to `@request.auth.id != ""` (authenticated users only).
3. THE Migration_Script SHALL set PocketBase update/delete rules to `@request.auth.id = user_id`.
4. THE Migration_Script SHALL set admin-only collections (`email_logs`, `operations_activity_log`, `admin_roles`) to empty rules (admin-only access via PocketBase Admin UI).
5. WHEN a request violates an access rule, THE PocketBase_Client SHALL receive a 403 error that THE Data_Access_Layer SHALL surface as a structured error.

---

### Requirement 7: Environment Configuration

**User Story:** As a developer, I want the application to connect to PocketBase using environment variables, so that the backend URL can be changed without code modifications.

#### Acceptance Criteria

1. THE application SHALL read the PocketBase server URL from `NEXT_PUBLIC_POCKETBASE_URL` environment variable.
2. THE Migration_Script SHALL read admin credentials from `POCKETBASE_ADMIN_EMAIL` and `POCKETBASE_ADMIN_PASSWORD` environment variables.
3. WHEN `NEXT_PUBLIC_POCKETBASE_URL` is not set, THE PocketBase_Client SHALL default to `http://127.0.0.1:8090`.
4. THE project SHALL include an updated `.env.local.example` file documenting all required PocketBase environment variables.
5. THE project SHALL remove all `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` references from application code after migration.

---

### Requirement 8: Notifications Collection

**User Story:** As a developer, I want the notifications system migrated to PocketBase, so that in-app notifications continue to work.

#### Acceptance Criteria

1. THE Migration_Script SHALL create a `notifications` collection with fields: `user_id` (relation → users), `title` (text), `message` (text), `type` (text), `data` (json), `is_read` (bool), `created_at` (date).
2. WHEN a notification is created, THE Data_Access_Layer SHALL insert a record into the `notifications` collection.
3. WHEN a user marks a notification as read, THE Data_Access_Layer SHALL update the `is_read` field to `true`.
4. THE Data_Access_Layer SHALL support real-time notification updates using PocketBase's `pb.collection('notifications').subscribe(...)` API.

---

### Requirement 9: Backward Compatibility and Cleanup

**User Story:** As a developer, I want all Supabase SDK references removed from the codebase after migration, so that the project has no dependency on Supabase.

#### Acceptance Criteria

1. WHEN the migration is complete, THE project SHALL contain no imports from `@supabase/supabase-js` or `@supabase/ssr` in application code.
2. THE project SHALL remove the `lib/supabase/` directory after all modules are replaced by `lib/pocketbase/`.
3. THE `package.json` SHALL remove `@supabase/supabase-js` and related Supabase packages from dependencies.
4. THE `package.json` SHALL add `pocketbase` as a dependency.
5. WHEN the migration is complete, THE application SHALL pass all existing TypeScript type checks with no new type errors introduced by the migration.
