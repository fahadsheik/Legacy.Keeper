/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1819085561")

  // add field
  collection.fields.addAt(8, new Field({
    "hidden": false,
    "id": "autodate_created_pbc_1819085561",
    "name": "created",
    "onCreate": true,
    "onUpdate": false,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  // add field
  collection.fields.addAt(9, new Field({
    "hidden": false,
    "id": "autodate_updated_pbc_1819085561",
    "name": "updated",
    "onCreate": true,
    "onUpdate": true,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1819085561")

  // remove field
  collection.fields.removeById("autodate_created_pbc_1819085561")

  // remove field
  collection.fields.removeById("autodate_updated_pbc_1819085561")

  return app.save(collection)
})
