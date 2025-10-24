/* eslint-disable no-console */
const mongoose = require('mongoose')
const PoxModel = require('../src/apis/pox/model')
const { MONGO_URI } = require('../config/secrets.json')

const update = async () => {
   try {
      await mongoose.connect(MONGO_URI)
      await PoxModel.updateMany(
         {},
         { $set: { area_unit: 'SQMS' } },
         { new: true }
      )
      console.log('All Pox updated with new property')
      process.exit(0)
   } catch (error) {
      console.error({ error })
      process.exit(1)
   }
}

update()
