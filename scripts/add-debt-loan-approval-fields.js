/**
 * Adds the debt/loan approval workflow fields to the `debts_loans` PocketBase collection.
 *
 * New fields:
 *   - person_email   (text, required)
 *   - interest_rate  (number, nullable)
 *   - interest_cycle (text, nullable — enum: weekly/monthly/yearly)
 *   - approval_token (text, unique, nullable)
 *   - approval_status (text — enum: pending/approved/rejected, default "pending")
 *   - is_locked      (bool, default false)
 *
 * Usage:
 *   node scripts/add-debt-loan-approval-fields.js
 *
 * Environment variables (optional — falls back to dev defaults):
 *   NEXT_PUBLIC_POCKETBASE_URL   PocketBase server URL
 *   POCKETBASE_ADMIN_EMAIL       Superuser email
 *   POCKETBASE_ADMIN_PASSWORD    Superuser password
 *
 * The script is idempotent: fields that already exist are skipped.
 */

const PB_URL = process.env.NEXT_PUBLIC_POCKETBASE_URL || "http://127.0.0.1:8090"
const ADMIN_EMAIL = process.env.POCKETBASE_ADMIN_EMAIL || "admin@legacykeeper.com"
const ADMIN_PASSWORD = process.env.POCKETBASE_ADMIN_PASSWORD || "changeme_admin_password"

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

async function getAdminToken() {
  const res = await fetch(`${PB_URL}/api/collections/_superusers/auth-with-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identity: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Admin auth failed: ${err}`)
  }
  return (await res.json()).token
}

// ---------------------------------------------------------------------------
// Collection helpers
// ---------------------------------------------------------------------------

async function getCollection(token, name) {
  const res = await fetch(`${PB_URL}/api/collections/${name}`, {
    headers: { Authorization: token },
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Failed to fetch collection "${name}": ${err}`)
  }
  return res.json()
}

async function updateCollection(token, id, fields) {
  const res = await fetch(`${PB_URL}/api/collections/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: token },
    body: JSON.stringify({ fields }),
  })
  const data = await res.json()
  if (!res.ok) {
    throw new Error(`Failed to update collection: ${JSON.stringify(data)}`)
  }
  return data
}

// ---------------------------------------------------------------------------
// New field definitions
// ---------------------------------------------------------------------------

/**
 * Returns the list of new field definitions to add.
 * Each definition follows the PocketBase field schema format.
 */
function newFieldDefinitions() {
  return [
    {
      name: "person_email",
      type: "text",
      required: true,
      system: false,
      hidden: false,
      presentable: false,
    },
    {
      name: "interest_rate",
      type: "number",
      required: false,
      system: false,
      hidden: false,
      presentable: false,
      min: null,
      max: null,
      onlyInt: false,
    },
    {
      name: "interest_cycle",
      type: "text",
      required: false,
      system: false,
      hidden: false,
      presentable: false,
    },
    {
      name: "approval_token",
      type: "text",
      required: false,
      system: false,
      hidden: false,
      presentable: false,
    },
    {
      name: "approval_status",
      type: "text",
      required: false,
      system: false,
      hidden: false,
      presentable: false,
    },
    {
      name: "is_locked",
      type: "bool",
      required: false,
      system: false,
      hidden: false,
      presentable: false,
    },
  ]
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log(`Connecting to PocketBase at ${PB_URL}`)

  let token
  try {
    token = await getAdminToken()
    console.log("✓ Admin authenticated\n")
  } catch (e) {
    console.error("✗ Auth failed:", e.message)
    process.exit(1)
  }

  let col
  try {
    col = await getCollection(token, "debts_loans")
    console.log(`✓ Found collection "debts_loans" (id: ${col.id})`)
  } catch (e) {
    console.error("✗ Could not fetch debts_loans collection:", e.message)
    process.exit(1)
  }

  const existingFieldNames = new Set((col.fields || []).map((f) => f.name))
  const toAdd = newFieldDefinitions().filter((f) => {
    if (existingFieldNames.has(f.name)) {
      console.log(`  ⚠ Field "${f.name}" already exists — skipping`)
      return false
    }
    return true
  })

  if (toAdd.length === 0) {
    console.log("\nAll fields already present. Nothing to do.")
    return
  }

  console.log(`\nAdding ${toAdd.length} new field(s): ${toAdd.map((f) => f.name).join(", ")}`)

  const updatedFields = [...(col.fields || []), ...toAdd]

  try {
    await updateCollection(token, col.id, updatedFields)
    console.log("\n✓ Collection updated successfully!")
    console.log("\nFields added:")
    for (const f of toAdd) {
      const extra = f.required ? " (required)" : " (optional)"
      console.log(`  • ${f.name} [${f.type}]${extra}`)
    }
  } catch (e) {
    console.error("✗ Failed to update collection:", e.message)
    process.exit(1)
  }

  console.log("\nDone. Remember to:")
  console.log("  1. Set default values in PocketBase Admin UI if needed:")
  console.log('     - approval_status → "pending"')
  console.log('     - is_locked       → false')
  console.log("  2. Add a unique index on approval_token via the PocketBase Admin UI.")
}

main().catch((e) => {
  console.error("Unexpected error:", e)
  process.exit(1)
})
