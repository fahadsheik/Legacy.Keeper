/**
 * Run this script once to create all required PocketBase collections.
 * Usage: node scripts/setup-pocketbase-collections.js
 *
 * Make sure PocketBase is running on http://127.0.0.1:8090 and you have
 * a superuser account. Set PB_ADMIN_EMAIL and PB_ADMIN_PASSWORD env vars
 * or edit the defaults below.
 */

const PB_URL = process.env.NEXT_PUBLIC_POCKETBASE_URL || "http://127.0.0.1:8090"
const ADMIN_EMAIL = process.env.POCKETBASE_ADMIN_EMAIL || "admin@legacykeeper.com"
const ADMIN_PASSWORD = process.env.POCKETBASE_ADMIN_PASSWORD || "changeme_admin_password"

async function getAdminToken() {
  const res = await fetch(`${PB_URL}/api/collections/users/auth-with-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identity: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  })
  // Try superuser endpoint
  const res2 = await fetch(`${PB_URL}/api/collections/_superusers/auth-with-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identity: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  })
  if (!res2.ok) {
    const err = await res2.text()
    throw new Error(`Admin auth failed: ${err}`)
  }
  const data = await res2.json()
  return data.token
}

async function createCollection(token, schema) {
  const res = await fetch(`${PB_URL}/api/collections`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
    },
    body: JSON.stringify(schema),
  })
  const data = await res.json()
  if (!res.ok) {
    if (data.message?.includes("already exists") || data.code === 400) {
      console.log(`  ⚠ Collection "${schema.name}" already exists, skipping.`)
      return
    }
    throw new Error(`Failed to create "${schema.name}": ${JSON.stringify(data)}`)
  }
  console.log(`  ✓ Created collection: ${schema.name}`)
}

const OPEN_RULES = {
  listRule: "",
  viewRule: "",
  createRule: "",
  updateRule: "",
  deleteRule: "",
}

const collections = [
  {
    name: "roles",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "name", type: "text", required: true },
      { name: "description", type: "text" },
    ],
  },
  {
    name: "user_roles",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "role_id", type: "text", required: true },
      { name: "related_user_id", type: "text" },
      { name: "access_categories", type: "json" },
      { name: "status", type: "text" },
    ],
  },
  {
    name: "transactions",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "name", type: "text", required: true },
      { name: "amount", type: "number", required: true },
      { name: "transaction_type", type: "text", required: true },
      { name: "payment_mode", type: "text" },
      { name: "date", type: "text" },
      { name: "description", type: "text" },
      { name: "person", type: "text" },
      { name: "attachment_url", type: "text" },
    ],
  },
  {
    name: "debts_loans",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "person", type: "text", required: true },
      { name: "amount", type: "number", required: true },
      { name: "interest", type: "number" },
      { name: "amount_due", type: "number" },
      { name: "start_date", type: "text" },
      { name: "due_date", type: "text" },
      { name: "payment_mode", type: "text" },
      { name: "security", type: "text" },
      { name: "purpose", type: "text" },
      { name: "attachment_url", type: "text" },
      { name: "transaction_type", type: "text", required: true },
      { name: "status", type: "text" },
    ],
  },
  {
    name: "deposits_investments",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "name", type: "text", required: true },
      { name: "amount", type: "number", required: true },
      { name: "investment_type", type: "text", required: true },
      { name: "description", type: "text" },
      { name: "paid_to", type: "text" },
      { name: "date", type: "text" },
      { name: "maturity_date", type: "text" },
      { name: "interest_rate", type: "number" },
      { name: "expected_returns", type: "number" },
      { name: "attachment_url", type: "text" },
      { name: "status", type: "text" },
    ],
  },
  {
    name: "insurance",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "name", type: "text", required: true },
      { name: "amount", type: "number", required: true },
      { name: "insurance_type", type: "text", required: true },
      { name: "description", type: "text" },
      { name: "date", type: "text" },
      { name: "coverage_period", type: "text" },
      { name: "attachment_url", type: "text" },
    ],
  },
  {
    name: "business_plans",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "business_name", type: "text", required: true },
      { name: "business_type", type: "text", required: true },
      { name: "ownership_percentage", type: "text" },
      { name: "investment_amount", type: "number" },
      { name: "succession_plans", type: "text" },
      { name: "attachment_url", type: "text" },
    ],
  },
  {
    name: "health_records",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "member_name", type: "text", required: true },
      { name: "dob", type: "text" },
      { name: "gender", type: "text" },
      { name: "blood_group", type: "text" },
      { name: "contact_number", type: "text" },
      { name: "medical_conditions", type: "text" },
      { name: "allergies", type: "text" },
      { name: "medications", type: "text" },
      { name: "emergency_contact", type: "text" },
      { name: "attachment_url", type: "text" },
    ],
  },
  {
    name: "health_conditions",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "health_record_id", type: "text", required: true },
      { name: "condition_name", type: "text", required: true },
      { name: "doctor_name", type: "text" },
      { name: "visit_date", type: "text" },
      { name: "description", type: "text" },
      { name: "attachment_url", type: "text" },
    ],
  },
  {
    name: "family_members",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "member_name", type: "text", required: true },
      { name: "relationship", type: "text" },
      { name: "contact_number", type: "text" },
      { name: "dob", type: "text" },
      { name: "gender", type: "text" },
      { name: "blood_group", type: "text" },
      { name: "profile_photo_url", type: "text" },
    ],
  },
  {
    name: "family_documents",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "family_member_id", type: "text", required: true },
      { name: "user_id", type: "text", required: true },
      { name: "document_title", type: "text", required: true },
      { name: "document_category", type: "text" },
      { name: "document_date", type: "text" },
      { name: "description", type: "text" },
      { name: "attachment_url", type: "text" },
    ],
  },
  {
    name: "documents",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "title", type: "text", required: true },
      { name: "description", type: "text" },
      { name: "document_type", type: "text", required: true },
      { name: "attachment_url", type: "text" },
    ],
  },
  {
    name: "digital_accounts",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "account_name", type: "text", required: true },
      { name: "account_id_no", type: "text" },
      { name: "password_phone", type: "text" },
      { name: "login_contact", type: "text" },
      { name: "description", type: "text" },
      { name: "government_id_url", type: "text" },
      { name: "date", type: "text" },
    ],
  },
  {
    name: "reminders",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "reminder_name", type: "text", required: true },
      { name: "category", type: "text" },
      { name: "start_date", type: "text", required: true },
      { name: "frequency", type: "number" },
      { name: "notes", type: "text" },
      { name: "attachment_url", type: "text" },
    ],
  },
  {
    name: "nominees",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "name", type: "text", required: true },
      { name: "email", type: "text", required: true },
      { name: "relationship", type: "text" },
      { name: "phone", type: "text" },
      { name: "access_categories", type: "json" },
      { name: "profile_photo_url", type: "text" },
      { name: "government_id_url", type: "text" },
      { name: "status", type: "text" },
      { name: "invitation_token", type: "text" },
      { name: "invitation_sent_at", type: "text" },
      { name: "invitation_responded_at", type: "text" },
    ],
  },
  {
    name: "trustees",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "trustee_id", type: "text" },
      { name: "name", type: "text", required: true },
      { name: "email", type: "text", required: true },
      { name: "relationship", type: "text" },
      { name: "phone", type: "text" },
      { name: "profile_photo_url", type: "text" },
      { name: "government_id_url", type: "text" },
      { name: "approval_type", type: "text" },
      { name: "status", type: "text" },
      { name: "invitation_token", type: "text" },
      { name: "invitation_sent_at", type: "text" },
      { name: "invitation_responded_at", type: "text" },
    ],
  },
  {
    name: "notifications",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "title", type: "text", required: true },
      { name: "message", type: "text", required: true },
      { name: "type", type: "text", required: true },
      { name: "read", type: "bool" },
      { name: "data", type: "json" },
    ],
  },
  {
    name: "requests",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "recipient_id", type: "text" },
      { name: "title", type: "text", required: true },
      { name: "amount", type: "number", required: true },
      { name: "comment", type: "text" },
      { name: "status", type: "text" },
      { name: "transaction_type", type: "text" },
      { name: "details", type: "text" },
      { name: "attachment_url", type: "text" },
    ],
  },
  {
    name: "special_messages",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "sender_id", type: "text", required: true },
      { name: "recipient_ids", type: "json" },
      { name: "message", type: "text", required: true },
      { name: "attachment_url", type: "text" },
      { name: "is_for_all", type: "bool" },
    ],
  },
  {
    name: "wills",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "title", type: "text", required: true },
      { name: "content", type: "text" },
      { name: "creation_date", type: "text" },
      { name: "attachment_url", type: "text" },
      { name: "status", type: "text" },
    ],
  },
  {
    name: "audit_logs",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "action", type: "text", required: true },
      { name: "collection", type: "text" },
      { name: "record_id", type: "text" },
      { name: "details", type: "json" },
    ],
  },
  {
    name: "admin_user_roles",
    type: "base",
    ...OPEN_RULES,
    fields: [
      { name: "user_id", type: "text", required: true },
      { name: "admin_role", type: "text", required: true },
      { name: "status", type: "text" },
    ],
  },
]

async function main() {
  console.log("Connecting to PocketBase at", PB_URL)
  let token
  try {
    token = await getAdminToken()
    console.log("✓ Admin authenticated\n")
  } catch (e) {
    console.error("✗ Auth failed:", e.message)
    process.exit(1)
  }

  console.log("Creating collections...")
  for (const col of collections) {
    try {
      await createCollection(token, col)
    } catch (e) {
      console.error(`  ✗ Error: ${e.message}`)
    }
  }

  // Seed default roles
  console.log("\nSeeding default roles...")
  try {
    const pb = await fetch(`${PB_URL}/api/collections/roles/records`, {
      headers: { Authorization: token },
    })
    const existing = await pb.json()
    const existingNames = (existing.items || []).map((r) => r.name)

    for (const role of ["user", "nominee", "trustee"]) {
      if (!existingNames.includes(role)) {
        const r = await fetch(`${PB_URL}/api/collections/roles/records`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: token },
          body: JSON.stringify({ name: role, description: `${role} role` }),
        })
        if (r.ok) console.log(`  ✓ Created role: ${role}`)
      } else {
        console.log(`  ⚠ Role "${role}" already exists`)
      }
    }
  } catch (e) {
    console.error("  ✗ Role seeding error:", e.message)
  }

  console.log("\n✓ Setup complete!")
}

main()
