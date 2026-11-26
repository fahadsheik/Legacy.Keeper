/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1093794761")

  // add field
  collection.fields.addAt(7, new Field({
    "hidden": false,
    "id": "autodate_created_pbc_1093794761",
    "name": "created",
    "onCreate": true,
    "onUpdate": false,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  // add field
  collection.fields.addAt(8, new Field({
    "hidden": false,
    "id": "autodate_updated_pbc_1093794761",
    "name": "updated",
    "onCreate": true,
    "onUpdate": true,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1093794761")

  // remove field
  collection.fields.removeById("autodate_created_pbc_1093794761")

  // remove field
  collection.fields.removeById("autodate_updated_pbc_1093794761")

  return app.save(collection)
})
