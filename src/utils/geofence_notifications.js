/* eslint-disable camelcase */
/* eslint-disable no-console */
const PoxModel = require('../apis/pox/model')
const GeofenceModel = require('../apis/geofences/model')
const NotificationModel = require('../apis/notifications/model')
const send_mail = require('./send-mail')
const { GET_USER } = require('./firebase-requests')
const { MAP_URL } = require('../../config/secrets.json')

const notify_user = async (pox, geofence) => {
   const message = `A new ${pox.type} for ${pox.pay_type} is added in ${geofence?.name}.`

   const obj = {
      notification_type: 'Geofence_Alert',
      by: 'System',
      about: pox.id,
      for: geofence.creator_id,
      message,
   }

   const check_if_exist_already = await NotificationModel.findOne(obj)
   if (!check_if_exist_already) {
      await NotificationModel.create(obj)
      const user = await GET_USER(geofence.creator_id)
      const mail_config = {
         to: user.email,
         subject: 'New Pox available',
         html: `<div>
         <h1>HI ${user.displayName}</h1>
         <p>${message} <a href="${MAP_URL}/${pox.type.toLowerCase()}/${
            pox.id
         }" target="_blank">${pox.name}</a></p>
         <p>Located at: ${pox.address}</p>
         </div>`,
      }
      send_mail(mail_config)
   }
}

const check = ({ lat, lng }, bounds) => {
   const southWest = bounds[0]
   const northEast = bounds[1]

   if (
      lat >= southWest[0] &&
      lng >= southWest[1] &&
      lat <= northEast[0] &&
      lng <= northEast[1]
   )
      return true
   return false
}

module.exports.NOTIFICATION = async () => {
   const interval = 1000 * 60 * 60 * 24

   const poxes = await PoxModel.find({
      createdAt: {
         $gte: new Date(Date.now() - interval),
      },
   })

   const geofences = await GeofenceModel.find({})

   await Promise.all(
      geofences.map(async (geofence) =>
         Promise.all(
            poxes?.map(async (pox) => {
               if (pox.publishedBy.uid !== geofence.creator_id) {
                  if (
                     geofence.pox_type === 'All' ||
                     geofence.pox_type === pox.type
                  ) {
                     const res = check(pox.position, geofence.bounds)
                     if (res) await notify_user(pox, geofence)
                     else return null
                  }
                  return null
               }
               return null
            })
         )
      )
   )
}
