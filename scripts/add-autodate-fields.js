/**
 * Adds `created` and `updated` autodate fields to all custom collections
 * that are missing them.
 * Usage: node scripts/add-autodate-fields.js
 */

const PB_URL = process.env.NEXT_PUBLIC_POCKETBASE_URL || "http://127.0.0.1:8090"
const ADMIN_EMAIL = process.env.POCKETBASE_ADMIN_EMAIL || "admin@legacykeeper.com"
const ADMIN_PASSWORD = process.env.POCKETBASE_ADMIN_PASSWORD || "changeme_admin_password"

async function getAdminToken() {
  const res = await fetch(`${PB_URL}/api/collections/_superusers/auth-with-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identity: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  })
  if (!res.ok) throw new Error(`Admin auth failed: ${await res.text()}`)
  return (await res.json()).token
}

async function getCollections(token) {
  const res = await fetch(`${PB_URL}/api/collections?perPage=200`, {
    headers: { Authorization: token },
  })
  if (!res.ok) throw new Error(`Failed to list collections: ${await res.text()}`)
  return (await res.json()).items
}

async function updateCollection(token, col) {
  const res = await fetch(`${PB_URL}/api/collections/${col.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: token },
    body: JSON.stringify({ fields: col.fields }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(`Failed to update "${col.name}": ${JSON.stringify(data)}`)
  return data
}

const SYSTEM_COLLECTIONS = ["_mfas", "_otps", "_externalAuths", "_authOrigins", "_superusers", "users"]

async function main() {
  const token = await getAdminToken()
  console.log("✓ Authenticated as admin")

  const collections = await getCollections(token)
  console.log(`Found ${collections.length} collections`)

  for (const col of collections) {
    if (SYSTEM_COLLECTIONS.includes(col.name)) continue

    const fields = col.fields || []
    const hasCreated = fields.some((f) => f.name === "created")
    const hasUpdated = fields.some((f) => f.name === "updated")

    if (hasCreated && hasUpdated) {
      console.log(`  ✓ ${col.name} already has created/updated`)
      continue
    }

    const newFields = [...fields]

    if (!hasCreated) {
      newFields.push({
        id: `autodate_created_${col.id}`,
        name: "created",
        type: "autodate",
        onCreate: true,
        onUpdate: false,
        system: false,
        hidden: false,
        presentable: false,
        required: false,
      })
    }

    if (!hasUpdated) {
      newFields.push({
        id: `autodate_updated_${col.id}`,
        name: "updated",
        type: "autodate",
        onCreate: true,
        onUpdate: true,
        system: false,
        hidden: false,
        presentable: false,
        required: false,
      })
    }

    try {
      await updateCollection(token, { ...col, fields: newFields })
      console.log(`  ✓ Added created/updated to: ${col.name}`)
    } catch (e) {
      console.error(`  ✗ ${col.name}: ${e.message}`)
    }
  }

  console.log("\nDone.")
}

main().catch(console.error)
