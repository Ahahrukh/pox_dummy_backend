/* eslint-disable no-console */
const mongoose = require('mongoose')
const UserModel = require('../../src/apis/user/model')
const { MONGO_URI } = require('../../config/secrets.json')

const update = async () => {
   try {
      await mongoose.connect(MONGO_URI)
      await UserModel.updateMany(
         { access_type: 'agent' },
         { $set: { access_type: 'builder' } },
         { runValidators: true }
      )

      console.log('Agent Users upgraded to Builder type')
      process.exit(0)
   } catch (err) {
      console.error({ err })
      process.exit(1)
   }
}

update()
