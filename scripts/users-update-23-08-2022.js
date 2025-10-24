/* eslint-disable no-console */
const mongoose = require('mongoose')
const firebaseAdmin = require('../config/firebase')
const UserModel = require('../src/apis/user/model')
const { MONGO_URI } = require('../config/secrets.json')
const { genUserId } = require('../src/utils/gen-customIds')

const getUsers = (maxResults = 1000) =>
   firebaseAdmin
      .auth()
      .listUsers(maxResults)
      .then(async ({ users }) =>
         (
            await Promise.all(
               users.map(async (userCred) => {
                  if (userCred.providerData[0].providerId === 'google.com') {
                     return userCred.uid
                  }
                  return null
               })
            )
         ).filter((e) => e)
      )
      .catch((err) => {
         console.error(err)
         process.exit(1)
      })

const update = async () => {
   try {
      await mongoose.connect(MONGO_URI)
      const users = await getUsers()
      await Promise.all(
         users.map(async (uid, idx) => {
            const id = genUserId(idx)
            const exists = await UserModel.findOne({ uid })
            if (exists) {
               await UserModel.findOneAndUpdate(
                  { uid },
                  { $set: { id } },
                  { new: true }
               )
            } else {
               await UserModel.create({ uid, id })
            }
         })
      )
      console.info(
         'User details have been update with new custom ID in mongoDB'
      )
      process.exit(0)
   } catch (err) {
      console.error({ err })
      process.exit(1)
   }
}

update()
