/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1921139819")

  collection.fields.addAt(99, new Field({
    "autogeneratePattern": "",
    "hidden": false,
    "id": "text_person_email_dl",
    "max": 0,
    "min": 0,
    "name": "person_email",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }))

  collection.fields.addAt(99, new Field({
    "hidden": false,
    "id": "number_interest_rate_dl",
    "max": null,
    "min": null,
    "name": "interest_rate",
    "onlyInt": false,
    "presentable": false,
    "required": false,
    "system": false,
    "type": "number"
  }))

  collection.fields.addAt(99, new Field({
    "autogeneratePattern": "",
    "hidden": false,
    "id": "text_interest_cycle_dl",
    "max": 0,
    "min": 0,
    "name": "interest_cycle",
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
    "id": "text_approval_token_dl",
    "max": 0,
    "min": 0,
    "name": "approval_token",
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
    "id": "text_approval_status_dl",
    "max": 0,
    "min": 0,
    "name": "approval_status",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }))

  collection.fields.addAt(99, new Field({
    "hidden": false,
    "id": "bool_is_locked_dl",
    "name": "is_locked",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "bool"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1921139819")

  collection.fields.removeById("text_person_email_dl")
  collection.fields.removeById("number_interest_rate_dl")
  collection.fields.removeById("text_interest_cycle_dl")
  collection.fields.removeById("text_approval_token_dl")
  collection.fields.removeById("text_approval_status_dl")
  collection.fields.removeById("bool_is_locked_dl")

  return app.save(collection)
})
