/* eslint-disable no-console */
const mongoose = require('mongoose')
const UserModel = require('../../src/apis/user/model')
const { MONGO_URI } = require('../../config/secrets.json')

const update = async () => {
   try {
      await mongoose.connect(MONGO_URI)
      await UserModel.updateMany(
         { access_type: undefined },
         { $set: { access_type: 'basic' } },
         { runValidators: true }
      )

      console.log('Users upgraded to Basic type')
      process.exit(0)
   } catch (err) {
      console.error({ err })
      process.exit(1)
   }
}

update()
