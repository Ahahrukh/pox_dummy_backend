/* eslint-disable no-console */
const PoxModel = require('../apis/pox/model')
const { DELETE_IMAGES } = require('./firebase-requests')

module.exports.POXES_CLEANUP = async () => {
   const lifetime = 31
   const days = 1000 * 60 * 60 * 24 * lifetime
   const today = Date.now()

   const expiredPoxes = await PoxModel.find({
      createdAt: { $lt: new Date(today - days) },
   }).select('createdAt images')

   if (expiredPoxes.length > 0) {
      if (expiredPoxes?.images?.length > 0) {
         await Promise.all(
            expiredPoxes?.images?.map(async ({ pathname }) => {
               await DELETE_IMAGES(pathname)
            })
         )
      }
      await PoxModel.deleteMany({
         _id: { $in: expiredPoxes.map((e) => e._id) },
      })

      console.log(
         `${expiredPoxes.length} expired Poxes: ${new Date(
            today
         ).toLocaleDateString()}`
      )
   }

   console.log(`No expired Poxes: ${new Date(today).toLocaleDateString()}`)
}
