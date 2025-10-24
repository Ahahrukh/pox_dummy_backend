/* eslint-disable no-console */
const mongoose = require('mongoose')
const UserModel = require('../src/apis/user/model')
const PoxModel = require('../src/apis/pox/model')
const { MONGO_URI } = require('../config/secrets.json')

const update = async () => {
   try {
      await mongoose.connect(MONGO_URI)
      const users = await UserModel.find({})

      await Promise.all(
         users.map(async (user) => {
            const poxesPublished = await PoxModel.find({
               publishedBy: { uid: user.uid },
            }).count()
            await UserModel.findByIdAndUpdate(user._id, {
               coins: poxesPublished * 100,
            })
         })
      )

      console.log('Coins added')
      process.exit(0)
   } catch (err) {
      console.error({ err })
      process.exit(1)
   }
}

update()
