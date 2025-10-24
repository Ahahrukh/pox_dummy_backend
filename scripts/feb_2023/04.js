/* eslint-disable no-console */
const mongoose = require('mongoose')
const UserModel = require('../../src/apis/user/model')
const { MONGO_URI } = require('../../config/secrets.json')

const update = async () => {
   try {
      await mongoose.connect(MONGO_URI)
      await UserModel.updateMany(
         { isAdmin: true },
         { $set: { admin_type: 'super_admin' } },
         { runValidators: true }
      )

      console.log('Super Admin given admin type of super_admin')
      process.exit(0)
   } catch (err) {
      console.error({ err })
      process.exit(1)
   }
}

update()
