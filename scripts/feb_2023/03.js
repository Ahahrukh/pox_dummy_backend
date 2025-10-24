/* eslint-disable no-console */
const mongoose = require('mongoose')
const GeofenceModel = require('../../src/apis/geofences/model')
const { MONGO_URI } = require('../../config/secrets.json')

const update = async () => {
   try {
      await mongoose.connect(MONGO_URI)
      await GeofenceModel.updateMany(
         { pox_type: undefined },
         { $set: { pox_type: 'All' } },
         { runValidators: true }
      )

      console.log('Set default Pox Type for geofence to All')
      process.exit(0)
   } catch (err) {
      console.error({ err })
      process.exit(1)
   }
}

update()
