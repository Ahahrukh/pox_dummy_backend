/* eslint-disable no-console */
const mongoose = require('mongoose')
const PoxModel = require('../src/apis/pox/model')
const { MONGO_URI } = require('../config/secrets.json')

const Run = async () => {
   try {
      await mongoose.connect(MONGO_URI)
      await PoxModel.updateMany(
         { status: 'inactive' },
         { $set: { status: 'active', activeFrom: Date.now() } },
         { runValidators: true }
      )
      console.log('All Poxes updated to Active')
      process.exit(0)
   } catch (error) {
      console.error({ error })
      process.exit(1)
   }
}

Run()
