/* eslint-disable no-console */
const PoxModel = require('../apis/pox/model')
const NotificationModel = require('../apis/notifications/model')

module.exports.UPDATE_POX_STATUS = async () => {
   const today = Date.now()
   const days_30 = 1000 * 60 * 60 * 24 * 30
   const days_29 = 1000 * 60 * 60 * 24 * 29

   const poxes = await PoxModel.find({
      activeFrom: { $lt: new Date(today - days_29) },
   })

   await Promise.all(
      poxes.map(async (pox) => {
         const message = `Pox ${pox.name} will expired in the next 24 hours`

         const obj = {
            notification_type: 'Pox_Status_Alert',
            by: 'System',
            about: pox.id,
            for: pox.publishedBy.uid,
            message,
         }

         const check_if_exist_already = await NotificationModel.findOne(obj)
         if (!check_if_exist_already) await NotificationModel.create(obj)
      })
   )

   await PoxModel.updateMany(
      {
         activeFrom: { $lt: new Date(today - days_30) },
      },
      {
         $set: {
            status: 'inactive',
            inactive_reason: 'temporarily_unavailable',
         },
      },
      { new: true }
   )

   console.log(`Poxes status updated: ${new Date(today).toLocaleDateString()}`)
   console.log(
      `Poxes Status Notifications sent: ${new Date(today).toLocaleDateString()}`
   )
}
