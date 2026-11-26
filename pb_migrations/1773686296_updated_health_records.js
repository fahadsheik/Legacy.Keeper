/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_652193942")

  // add field
  collection.fields.addAt(12, new Field({
    "hidden": false,
    "id": "autodate_created_pbc_652193942",
    "name": "created",
    "onCreate": true,
    "onUpdate": false,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  // add field
  collection.fields.addAt(13, new Field({
    "hidden": false,
    "id": "autodate_updated_pbc_652193942",
    "name": "updated",
    "onCreate": true,
    "onUpdate": true,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_652193942")

  // remove field
  collection.fields.removeById("autodate_created_pbc_652193942")

  // remove field
  collection.fields.removeById("autodate_updated_pbc_652193942")

  return app.save(collection)
})
