/* eslint-disable no-console */
const mongoose = require('mongoose')
const NotificationModel = require('../../src/apis/notifications/model')
const { MONGO_URI } = require('../../config/secrets.json')

const update = async () => {
   try {
      await mongoose.connect(MONGO_URI)
      await NotificationModel.updateMany(
         { seen: undefined },
         { $set: { seen: false } },
         { new: true }
      )
      console.log('All Notifications have been updated with new property')
      process.exit(0)
   } catch (error) {
      console.error({ error })
      process.exit(1)
   }
}

update()
