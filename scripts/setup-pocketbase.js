#!/usr/bin/env node
/**
 * PocketBase Migration Script
 * Creates all collections, sets API rules, and seeds default data.
 *
 * Usage: node scripts/setup-pocketbase.js
 *
 * Required env vars:
 *   NEXT_PUBLIC_POCKETBASE_URL   - PocketBase server URL (default: http://127.0.0.1:8090)
 *   POCKETBASE_ADMIN_EMAIL       - Admin account email
 *   POCKETBASE_ADMIN_PASSWORD    - Admin account password
 */

// Load .env.local if present (for local development)
const fs = require('fs')
const path = require('path')

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return
  const lines = fs.readFileSync(filePath, 'utf8').split('\n')
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx === -1) continue
    const key = trimmed.slice(0, eqIdx).trim()
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[key]) process.env[key] = val
  }
}

loadEnvFile(path.join(__dirname, '..', '.env.local'))
loadEnvFile(path.join(__dirname, '..', '.env'))

const PB_URL = process.env.NEXT_PUBLIC_POCKETBASE_URL || 'http://127.0.0.1:8090'
const ADMIN_EMAIL = process.env.POCKETBASE_ADMIN_EMAIL
const ADMIN_PASSWORD = process.env.POCKETBASE_ADMIN_PASSWORD

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('ERROR: POCKETBASE_ADMIN_EMAIL and POCKETBASE_ADMIN_PASSWORD must be set.')
  process.exit(1)
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function pbFetch(path, options = {}) {
  const url = `${PB_URL}/api/${path}`
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  const text = await res.text()
  let json
  try { json = JSON.parse(text) } catch { json = { raw: text } }
  if (!res.ok) {
    const err = new Error(json.message || text)
    err.status = res.status
    err.data = json
    throw err
  }
  return json
}

let adminToken = null

async function authenticate() {
  console.log(`Authenticating as admin at ${PB_URL} ...`)
  const data = await pbFetch('admins/auth-with-password', {
    method: 'POST',
    body: JSON.stringify({ identity: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  })
  adminToken = data.token
  console.log('  ✓ Authenticated')
}

async function authFetch(path, options = {}) {
  return pbFetch(path, {
    ...options,
    headers: { Authorization: `Bearer ${adminToken}`, ...options.headers },
  })
}

/**
 * Create a collection. If it already exists (409 / name conflict), log a
 * warning and continue — idempotency guard for requirement 2.7 / 1.5.
 */
async function createCollection(schema) {
  try {
    await authFetch('collections', {
      method: 'POST',
      body: JSON.stringify(schema),
    })
    console.log(`  ✓ Created collection: ${schema.name}`)
  } catch (err) {
    if (err.status === 400 && err.data?.data?.name) {
      console.warn(`  ⚠ Collection already exists, skipping: ${schema.name}`)
    } else {
      console.warn(`  ⚠ Could not create ${schema.name}: ${err.message}`)
    }
  }
}

// ---------------------------------------------------------------------------
// Standard API rules for user-owned collections (Requirements 6.1–6.3)
// ---------------------------------------------------------------------------
const USER_RULES = {
  listRule: '@request.auth.id = user_id',
  viewRule: '@request.auth.id = user_id',
  createRule: '@request.auth.id != ""',
  updateRule: '@request.auth.id = user_id',
  deleteRule: '@request.auth.id = user_id',
}

// Admin-only collections — empty string means only PocketBase admins can access
const ADMIN_RULES = {
  listRule: '',
  viewRule: '',
  createRule: '',
  updateRule: '',
  deleteRule: '',
}

// Open read for reference tables (roles)
const OPEN_READ_RULES = {
  listRule: '',
  viewRule: '',
  createRule: '@request.auth.id != ""',
  updateRule: '',
  deleteRule: '',
}


// ---------------------------------------------------------------------------
// 3.2  Core user / role collections
// ---------------------------------------------------------------------------

async function createCoreCollections() {
  console.log('\n--- Core user/role collections ---')

  // users — auth collection (PocketBase built-in)
  // PocketBase creates a built-in "users" auth collection automatically.
  // We extend it with extra profile fields via a separate "profiles" approach,
  // but to keep parity with the Supabase schema we create a plain "users"
  // base collection that stores profile data (auth is handled by pb.authStore).
  await createCollection({
    name: 'users',
    type: 'auth',
    ...OPEN_READ_RULES,
    // Auth collections use different rule keys
    listRule: null,
    viewRule: '@request.auth.id = id',
    createRule: '',
    updateRule: '@request.auth.id = id',
    deleteRule: '@request.auth.id = id',
    schema: [
      { name: 'name',              type: 'text',   required: true },
      { name: 'phone',             type: 'text' },
      { name: 'dob',               type: 'date' },
      { name: 'gender',            type: 'text' },
      { name: 'government_id_url', type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
    ],
  })

  // roles
  await createCollection({
    name: 'roles',
    type: 'base',
    ...OPEN_READ_RULES,
    schema: [
      { name: 'name',        type: 'text', required: true },
      { name: 'description', type: 'text' },
    ],
  })

  // user_roles
  await createCollection({
    name: 'user_roles',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      {
        name: 'role_id', type: 'relation', required: true,
        options: { collectionId: 'roles', cascadeDelete: true, maxSelect: 1 },
      },
      {
        name: 'related_user_id', type: 'relation',
        options: { collectionId: 'users', cascadeDelete: false, maxSelect: 1 },
      },
      { name: 'status', type: 'text' },
    ],
  })

  // role_section_access
  await createCollection({
    name: 'role_section_access',
    type: 'base',
    ...OPEN_READ_RULES,
    schema: [
      {
        name: 'role_id', type: 'relation', required: true,
        options: { collectionId: 'roles', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'section', type: 'text', required: true },
    ],
  })
}

// ---------------------------------------------------------------------------
// 3.3  Financial collections
// ---------------------------------------------------------------------------

async function createFinancialCollections() {
  console.log('\n--- Financial collections ---')

  // transactions
  await createCollection({
    name: 'transactions',
    type: 'base',
    ...USER_RULES,
    schema: [
      { name: 'name',             type: 'text',   required: true },
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'amount',           type: 'number', required: true },
      { name: 'transaction_type', type: 'text',   required: true },
      { name: 'payment_mode',     type: 'text' },
      { name: 'date',             type: 'date' },
      { name: 'description',      type: 'text' },
      { name: 'person',           type: 'text' },
      { name: 'attachment_url',   type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
    ],
  })

  // debts_loans
  await createCollection({
    name: 'debts_loans',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'person',           type: 'text' },
      { name: 'amount',           type: 'number' },
      { name: 'interest',         type: 'number' },
      { name: 'amount_due',       type: 'number' },
      { name: 'start_date',       type: 'date' },
      { name: 'due_date',         type: 'date' },
      { name: 'transaction_type', type: 'text' },
      { name: 'status',           type: 'text' },
      { name: 'description',      type: 'text' },
      { name: 'attachment_url',   type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
    ],
  })

  // deposits_investments
  await createCollection({
    name: 'deposits_investments',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'name',             type: 'text' },
      { name: 'amount',           type: 'number' },
      { name: 'investment_type',  type: 'text' },
      { name: 'date',             type: 'date' },
      { name: 'maturity_date',    type: 'date' },
      { name: 'interest_rate',    type: 'number' },
      { name: 'expected_returns', type: 'number' },
      { name: 'status',           type: 'text' },
      { name: 'description',      type: 'text' },
      { name: 'attachment_url',   type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
    ],
  })

  // insurance
  await createCollection({
    name: 'insurance',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'name',            type: 'text' },
      { name: 'amount',          type: 'number' },
      { name: 'insurance_type',  type: 'text' },
      { name: 'date',            type: 'date' },
      { name: 'coverage_period', type: 'text' },
      { name: 'description',     type: 'text' },
      { name: 'attachment_url',  type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
    ],
  })

  // business_plans
  await createCollection({
    name: 'business_plans',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'business_name',          type: 'text' },
      { name: 'business_type',          type: 'text' },
      { name: 'ownership_percentage',   type: 'number' },
      { name: 'investment_amount',      type: 'number' },
      { name: 'succession_plans',       type: 'text' },
      { name: 'description',            type: 'text' },
      { name: 'attachment_url',         type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
    ],
  })

  // requests
  await createCollection({
    name: 'requests',
    type: 'base',
    listRule: '@request.auth.id = user_id || @request.auth.id = recipient_id',
    viewRule: '@request.auth.id = user_id || @request.auth.id = recipient_id',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id = user_id || @request.auth.id = recipient_id',
    deleteRule: '@request.auth.id = user_id',
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      {
        name: 'recipient_id', type: 'relation',
        options: { collectionId: 'users', cascadeDelete: false, maxSelect: 1 },
      },
      { name: 'title',            type: 'text' },
      { name: 'amount',           type: 'number' },
      { name: 'comment',          type: 'text' },
      { name: 'status',           type: 'text' },
      { name: 'transaction_type', type: 'text' },
      { name: 'details',          type: 'json' },
      { name: 'attachment_url',   type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
    ],
  })
}


// ---------------------------------------------------------------------------
// 3.4  Personal data collections
// ---------------------------------------------------------------------------

async function createPersonalDataCollections() {
  console.log('\n--- Personal data collections ---')

  // health_records
  await createCollection({
    name: 'health_records',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'member_name',        type: 'text' },
      { name: 'dob',                type: 'date' },
      { name: 'gender',             type: 'text' },
      { name: 'blood_group',        type: 'text' },
      { name: 'medical_conditions', type: 'text' },
      { name: 'allergies',          type: 'text' },
      { name: 'medications',        type: 'text' },
      { name: 'attachment_url',     type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
    ],
  })

  // health_conditions
  await createCollection({
    name: 'health_conditions',
    type: 'base',
    listRule: '@request.auth.id != ""',
    viewRule: '@request.auth.id != ""',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != ""',
    deleteRule: '@request.auth.id != ""',
    schema: [
      {
        name: 'health_record_id', type: 'relation', required: true,
        options: { collectionId: 'health_records', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'condition_name',  type: 'text' },
      { name: 'doctor_name',     type: 'text' },
      { name: 'visit_date',      type: 'date' },
      { name: 'description',     type: 'text' },
      { name: 'attachment_url',  type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
    ],
  })

  // family_members
  await createCollection({
    name: 'family_members',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'member_name',     type: 'text' },
      { name: 'contact_number',  type: 'text' },
      { name: 'relationship',    type: 'text' },
      { name: 'dob',             type: 'date' },
      { name: 'gender',          type: 'text' },
      { name: 'notes',           type: 'text' },
    ],
  })

  // family_documents
  await createCollection({
    name: 'family_documents',
    type: 'base',
    listRule: '@request.auth.id != ""',
    viewRule: '@request.auth.id != ""',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != ""',
    deleteRule: '@request.auth.id != ""',
    schema: [
      {
        name: 'family_member_id', type: 'relation', required: true,
        options: { collectionId: 'family_members', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'document_title',    type: 'text' },
      { name: 'document_category', type: 'text' },
      { name: 'document_date',     type: 'date' },
      { name: 'description',       type: 'text' },
      { name: 'attachment_url',    type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
    ],
  })

  // reminders
  await createCollection({
    name: 'reminders',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'reminder_name', type: 'text' },
      { name: 'category',      type: 'text' },
      { name: 'start_date',    type: 'date' },
      { name: 'frequency',     type: 'text' },
      { name: 'notes',         type: 'text' },
    ],
  })

  // digital_accounts
  await createCollection({
    name: 'digital_accounts',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'account_name',      type: 'text' },
      { name: 'account_id_no',     type: 'text' },
      { name: 'password_phone',    type: 'text' },
      { name: 'login_contact',     type: 'text' },
      { name: 'description',       type: 'text' },
      { name: 'date',              type: 'date' },
      { name: 'government_id_url', type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
    ],
  })

  // subscriptions
  await createCollection({
    name: 'subscriptions',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'subscription_name',  type: 'text' },
      { name: 'provider',           type: 'text' },
      { name: 'amount',             type: 'number' },
      { name: 'billing_cycle',      type: 'text' },
      { name: 'start_date',         type: 'date' },
      { name: 'next_payment_date',  type: 'date' },
      { name: 'auto_renewal',       type: 'bool' },
      { name: 'attachment_url',     type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
    ],
  })

  // documents
  await createCollection({
    name: 'documents',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'title',         type: 'text' },
      { name: 'description',   type: 'text' },
      { name: 'document_type', type: 'text' },
      { name: 'attachment_url', type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
    ],
  })

  // special_messages
  await createCollection({
    name: 'special_messages',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'message',        type: 'text' },
      { name: 'recipient_ids',  type: 'json' },
      { name: 'is_for_all',     type: 'bool' },
      { name: 'attachment_url', type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
    ],
  })
}

// ---------------------------------------------------------------------------
// 3.5  Trust / nominee collections
// ---------------------------------------------------------------------------

async function createTrustNomineeCollections() {
  console.log('\n--- Trust/nominee collections ---')

  // trustees
  await createCollection({
    name: 'trustees',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'name',                    type: 'text' },
      { name: 'email',                   type: 'email' },
      { name: 'relationship',            type: 'text' },
      { name: 'phone',                   type: 'text' },
      { name: 'approval_type',           type: 'text' },
      { name: 'status',                  type: 'text' },
      { name: 'invitation_token',        type: 'text' },
      { name: 'invitation_sent_at',      type: 'date' },
      { name: 'invitation_responded_at', type: 'date' },
      { name: 'profile_photo_url',       type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
      { name: 'government_id_url',       type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
    ],
  })

  // nominees
  await createCollection({
    name: 'nominees',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'name',                    type: 'text' },
      { name: 'email',                   type: 'email' },
      { name: 'relationship',            type: 'text' },
      { name: 'phone',                   type: 'text' },
      { name: 'access_categories',       type: 'json' },
      { name: 'status',                  type: 'text' },
      { name: 'invitation_token',        type: 'text' },
      { name: 'invitation_sent_at',      type: 'date' },
      { name: 'invitation_responded_at', type: 'date' },
      { name: 'profile_photo_url',       type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
      { name: 'government_id_url',       type: 'file',   options: { maxSelect: 1, maxSize: 10485760 } },
    ],
  })
}


// ---------------------------------------------------------------------------
// 3.6  Admin / operations collections
// ---------------------------------------------------------------------------

async function createAdminOperationsCollections() {
  console.log('\n--- Admin/operations collections ---')

  // notifications — user-owned
  await createCollection({
    name: 'notifications',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'title',      type: 'text' },
      { name: 'message',    type: 'text' },
      { name: 'type',       type: 'text' },
      { name: 'data',       type: 'json' },
      { name: 'is_read',    type: 'bool' },
      { name: 'created_at', type: 'date' },
    ],
  })

  // email_logs — admin-only (Requirement 6.4)
  await createCollection({
    name: 'email_logs',
    type: 'base',
    ...ADMIN_RULES,
    schema: [
      { name: 'recipient',          type: 'text', required: true },
      { name: 'subject',            type: 'text', required: true },
      { name: 'type',               type: 'text', required: true },
      { name: 'status',             type: 'text', required: true },
      { name: 'provider',           type: 'text', required: true },
      { name: 'provider_response',  type: 'json' },
      { name: 'data',               type: 'json' },
      { name: 'sent_at',            type: 'date' },
    ],
  })

  // affiliates
  await createCollection({
    name: 'affiliates',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'referral_code',            type: 'text', required: true },
      { name: 'commission_rate',          type: 'number' },
      { name: 'total_referrals',          type: 'number' },
      { name: 'total_commission_earned',  type: 'number' },
      { name: 'pending_commission',       type: 'number' },
      { name: 'paid_commission',          type: 'number' },
      { name: 'status',                   type: 'text' },
      { name: 'payment_method',           type: 'text' },
      { name: 'payment_details',          type: 'json' },
      { name: 'notes',                    type: 'text' },
      {
        name: 'approved_by', type: 'relation',
        options: { collectionId: 'users', cascadeDelete: false, maxSelect: 1 },
      },
      { name: 'approved_at', type: 'date' },
    ],
  })

  // affiliate_referrals
  await createCollection({
    name: 'affiliate_referrals',
    type: 'base',
    listRule: '@request.auth.id != ""',
    viewRule: '@request.auth.id != ""',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != ""',
    deleteRule: '@request.auth.id != ""',
    schema: [
      {
        name: 'affiliate_id', type: 'relation', required: true,
        options: { collectionId: 'affiliates', cascadeDelete: true, maxSelect: 1 },
      },
      {
        name: 'referred_user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'referral_code',      type: 'text' },
      { name: 'conversion_date',    type: 'date' },
      { name: 'commission_amount',  type: 'number' },
      { name: 'commission_status',  type: 'text' },
      { name: 'order_value',        type: 'number' },
      { name: 'notes',              type: 'text' },
    ],
  })

  // affiliate_payouts
  await createCollection({
    name: 'affiliate_payouts',
    type: 'base',
    listRule: '@request.auth.id != ""',
    viewRule: '@request.auth.id != ""',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != ""',
    deleteRule: '@request.auth.id != ""',
    schema: [
      {
        name: 'affiliate_id', type: 'relation', required: true,
        options: { collectionId: 'affiliates', cascadeDelete: true, maxSelect: 1 },
      },
      {
        name: 'user_id', type: 'relation',
        options: { collectionId: 'users', cascadeDelete: false, maxSelect: 1 },
      },
      { name: 'amount',          type: 'number', required: true },
      { name: 'payout_method',   type: 'text',   required: true },
      { name: 'payout_details',  type: 'json' },
      { name: 'transaction_id',  type: 'text' },
      { name: 'status',          type: 'text' },
      {
        name: 'processed_by', type: 'relation',
        options: { collectionId: 'users', cascadeDelete: false, maxSelect: 1 },
      },
      { name: 'processed_at', type: 'date' },
      { name: 'notes',        type: 'text' },
    ],
  })

  // admin_roles — admin-only (Requirement 6.4)
  await createCollection({
    name: 'admin_roles',
    type: 'base',
    ...ADMIN_RULES,
    schema: [
      { name: 'name',        type: 'text', required: true },
      { name: 'description', type: 'text' },
      { name: 'permissions', type: 'json' },
    ],
  })

  // admin_user_roles
  await createCollection({
    name: 'admin_user_roles',
    type: 'base',
    listRule: '@request.auth.id != ""',
    viewRule: '@request.auth.id != ""',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != ""',
    deleteRule: '@request.auth.id != ""',
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      {
        name: 'admin_role_id', type: 'relation', required: true,
        options: { collectionId: 'admin_roles', cascadeDelete: true, maxSelect: 1 },
      },
      {
        name: 'assigned_by', type: 'relation',
        options: { collectionId: 'users', cascadeDelete: false, maxSelect: 1 },
      },
      { name: 'assigned_at', type: 'date' },
      { name: 'status',      type: 'text' },
      { name: 'notes',       type: 'text' },
    ],
  })

  // operations_tasks
  await createCollection({
    name: 'operations_tasks',
    type: 'base',
    listRule: '@request.auth.id != ""',
    viewRule: '@request.auth.id != ""',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != ""',
    deleteRule: '@request.auth.id != ""',
    schema: [
      { name: 'title',               type: 'text', required: true },
      { name: 'description',         type: 'text' },
      { name: 'task_type',           type: 'text', required: true },
      { name: 'priority',            type: 'text' },
      { name: 'status',              type: 'text' },
      {
        name: 'assigned_to', type: 'relation',
        options: { collectionId: 'users', cascadeDelete: false, maxSelect: 1 },
      },
      {
        name: 'assigned_by', type: 'relation',
        options: { collectionId: 'users', cascadeDelete: false, maxSelect: 1 },
      },
      {
        name: 'related_user_id', type: 'relation',
        options: { collectionId: 'users', cascadeDelete: false, maxSelect: 1 },
      },
      { name: 'related_entity_type', type: 'text' },
      { name: 'related_entity_id',   type: 'text' },
      { name: 'due_date',            type: 'date' },
      { name: 'completed_at',        type: 'date' },
      { name: 'estimated_hours',     type: 'number' },
      { name: 'actual_hours',        type: 'number' },
      { name: 'notes',               type: 'text' },
      { name: 'attachments',         type: 'json' },
    ],
  })

  // operations_activity_log — admin-only (Requirement 6.4)
  await createCollection({
    name: 'operations_activity_log',
    type: 'base',
    ...ADMIN_RULES,
    schema: [
      {
        name: 'operator_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'action',      type: 'text', required: true },
      { name: 'entity_type', type: 'text', required: true },
      { name: 'entity_id',   type: 'text', required: true },
      { name: 'old_values',  type: 'json' },
      { name: 'new_values',  type: 'json' },
      { name: 'ip_address',  type: 'text' },
      { name: 'user_agent',  type: 'text' },
      { name: 'notes',       type: 'text' },
    ],
  })

  // user_tutorial_settings
  await createCollection({
    name: 'user_tutorial_settings',
    type: 'base',
    ...USER_RULES,
    schema: [
      {
        name: 'user_id', type: 'relation', required: true,
        options: { collectionId: 'users', cascadeDelete: true, maxSelect: 1 },
      },
      { name: 'completed_tutorials',  type: 'json' },
      { name: 'tutorial_preferences', type: 'json' },
    ],
  })
}


// ---------------------------------------------------------------------------
// 3.7  Default data seeding (Requirement 2.6)
// ---------------------------------------------------------------------------

async function seedDefaultData() {
  console.log('\n--- Seeding default data ---')

  // Fetch existing roles to avoid duplicates
  let existingRoles = []
  try {
    const res = await authFetch('collections/roles/records?perPage=50')
    existingRoles = (res.items || []).map(r => r.name)
  } catch {
    // collection may not exist yet — will fail gracefully
  }

  const defaultRoles = [
    { name: 'user',     description: 'Regular user' },
    { name: 'nominee',  description: 'Nominated beneficiary' },
    { name: 'trustee',  description: 'Trusted administrator' },
  ]

  for (const role of defaultRoles) {
    if (existingRoles.includes(role.name)) {
      console.log(`  ⚠ Role already exists, skipping: ${role.name}`)
      continue
    }
    try {
      await authFetch('collections/roles/records', {
        method: 'POST',
        body: JSON.stringify(role),
      })
      console.log(`  ✓ Seeded role: ${role.name}`)
    } catch (err) {
      console.warn(`  ⚠ Could not seed role ${role.name}: ${err.message}`)
    }
  }

  // Fetch existing admin_roles
  let existingAdminRoles = []
  try {
    const res = await authFetch('collections/admin_roles/records?perPage=50')
    existingAdminRoles = (res.items || []).map(r => r.name)
  } catch {
    // collection may not exist yet
  }

  const defaultAdminRoles = [
    {
      name: 'Super Admin',
      description: 'Full system access',
      permissions: { all: true },
    },
    {
      name: 'Operations Manager',
      description: 'Manage operations team and tasks',
      permissions: { operations: ['read', 'write', 'delete'], users: ['read', 'write'], affiliates: ['read', 'write'] },
    },
    {
      name: 'Affiliate Manager',
      description: 'Manage affiliate program',
      permissions: { affiliates: ['read', 'write', 'approve_payouts'], users: ['read'] },
    },
    {
      name: 'Support Agent',
      description: 'Handle user support tasks',
      permissions: { users: ['read', 'write'], tasks: ['read', 'write'] },
    },
    {
      name: 'Content Moderator',
      description: 'Review and moderate content',
      permissions: { content: ['read', 'write', 'moderate'], users: ['read'] },
    },
  ]

  for (const adminRole of defaultAdminRoles) {
    if (existingAdminRoles.includes(adminRole.name)) {
      console.log(`  ⚠ Admin role already exists, skipping: ${adminRole.name}`)
      continue
    }
    try {
      await authFetch('collections/admin_roles/records', {
        method: 'POST',
        body: JSON.stringify({ ...adminRole, permissions: JSON.stringify(adminRole.permissions) }),
      })
      console.log(`  ✓ Seeded admin role: ${adminRole.name}`)
    } catch (err) {
      console.warn(`  ⚠ Could not seed admin role ${adminRole.name}: ${err.message}`)
    }
  }
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------

async function main() {
  console.log('=== PocketBase Migration Script ===')
  console.log(`Target: ${PB_URL}\n`)

  try {
    // 3.1 — Authenticate
    await authenticate()

    // 3.2 — Core user/role collections
    await createCoreCollections()

    // 3.3 — Financial collections
    await createFinancialCollections()

    // 3.4 — Personal data collections
    await createPersonalDataCollections()

    // 3.5 — Trust/nominee collections
    await createTrustNomineeCollections()

    // 3.6 — Admin/operations collections
    await createAdminOperationsCollections()

    // 3.7 — Seed default data
    await seedDefaultData()

    console.log('\n=== Migration complete ✓ ===')
  } catch (err) {
    console.error('\nFATAL:', err.message)
    if (err.data) console.error('Details:', JSON.stringify(err.data, null, 2))
    process.exit(1)
  }
}

main()
