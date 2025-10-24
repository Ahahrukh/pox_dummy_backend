/* eslint-disable no-console */
const mongoose = require('mongoose')
const PoxModel = require('../../src/apis/pox/model')
const { MONGO_URI } = require('../../config/secrets.json')

const update = async () => {
   try {
      await mongoose.connect(MONGO_URI)
      await PoxModel.updateMany(
         {},
         { $set: { currency: 'INR' } },
         { runValidators: true }
      )

      console.log('Set Currency for all to INR')
      process.exit(0)
   } catch (err) {
      console.error({ err })
      process.exit(1)
   }
}

update()
