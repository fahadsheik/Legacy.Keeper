/// <reference path="../pb_data/types.d.ts" />
// Adds nominee_access (text: "immediate"|"after_death"|"after_date") and
// access_date (text, ISO date) to all entry collections.
// Default is "immediate" — handled at the application layer.

const COLLECTIONS = [
  "transactions",
  "debts_loans",
  "deposits_investments",
  "insurance",
  "digital_accounts",
  "wills",
  "business_plans",
]

migrate((app) => {
  for (const name of COLLECTIONS) {
    const collection = app.findCollectionByNameOrId(name)

    collection.fields.addAt(99, new Field({
      "autogeneratePattern": "",
      "hidden": false,
      "id": `text_${name}_nominee_access`,
      "max": 0,
      "min": 0,
      "name": "nominee_access",
      "pattern": "",
      "presentable": false,
      "primaryKey": false,
      "required": false,
      "system": false,
      "type": "text"
    }))

    collection.fields.addAt(99, new Field({
      "autogeneratePattern": "",
      "hidden": false,
      "id": `text_${name}_access_date`,
      "max": 0,
      "min": 0,
      "name": "access_date",
      "pattern": "",
      "presentable": false,
      "primaryKey": false,
      "required": false,
      "system": false,
      "type": "text"
    }))

    app.save(collection)
  }
}, (app) => {
  for (const name of COLLECTIONS) {
    const collection = app.findCollectionByNameOrId(name)
    collection.fields.removeById(`text_${name}_nominee_access`)
    collection.fields.removeById(`text_${name}_access_date`)
    app.save(collection)
  }
})
