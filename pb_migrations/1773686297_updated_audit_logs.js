/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_681515208")

  // add field
  collection.fields.addAt(6, new Field({
    "hidden": false,
    "id": "autodate_created_pbc_681515208",
    "name": "created",
    "onCreate": true,
    "onUpdate": false,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  // add field
  collection.fields.addAt(7, new Field({
    "hidden": false,
    "id": "autodate_updated_pbc_681515208",
    "name": "updated",
    "onCreate": true,
    "onUpdate": true,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_681515208")

  // remove field
  collection.fields.removeById("autodate_created_pbc_681515208")

  // remove field
  collection.fields.removeById("autodate_updated_pbc_681515208")

  return app.save(collection)
})
