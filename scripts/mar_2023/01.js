/* eslint-disable no-console */
const mongoose = require('mongoose')
const UserModel = require('../../src/apis/user/model')
const { MONGO_URI } = require('../../config/secrets.json')

const update = async () => {
   try {
      await mongoose.connect(MONGO_URI)
      await UserModel.findOneAndUpdate(
         { isAdmin: true },
         { $set: { id: 'A001', access_type: 'admin' } },
         { runValidators: true }
      )

      console.log('Admin id assigned')
      process.exit(0)
   } catch (err) {
      console.error({ err })
      process.exit(1)
   }
}

update()
