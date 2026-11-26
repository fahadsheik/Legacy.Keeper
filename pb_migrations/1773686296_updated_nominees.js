/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4191696594")

  // add field
  collection.fields.addAt(13, new Field({
    "hidden": false,
    "id": "autodate_created_pbc_4191696594",
    "name": "created",
    "onCreate": true,
    "onUpdate": false,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  // add field
  collection.fields.addAt(14, new Field({
    "hidden": false,
    "id": "autodate_updated_pbc_4191696594",
    "name": "updated",
    "onCreate": true,
    "onUpdate": true,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4191696594")

  // remove field
  collection.fields.removeById("autodate_created_pbc_4191696594")

  // remove field
  collection.fields.removeById("autodate_updated_pbc_4191696594")

  return app.save(collection)
})
