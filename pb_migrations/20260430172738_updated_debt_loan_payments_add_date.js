/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_debt_loan_payments")

  collection.fields.addAt(99, new Field({
    "autogeneratePattern": "",
    "hidden": false,
    "id": "text_dlp_payment_date",
    "max": 0, "min": 0,
    "name": "payment_date",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_debt_loan_payments")
  collection.fields.removeById("text_dlp_payment_date")
  return app.save(collection)
})
