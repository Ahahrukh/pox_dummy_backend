const mongoose = require('mongoose')

const notificationSchema = new mongoose.Schema(
   {
      message: {
         type: String,
      },
      by: {
         type: String,
         required: [true, 'user related to notification is required'],
      },
      about: {
         type: String,
         required: [true, 'pox related to notification is required'],
      },
      for: {
         type: String,
         required: [true, 'owner of notification is required'],
      },
      notification_type: {
         type: String,
         enum: ['Message_Alert', 'Pox_Status_Alert', 'Geofence_Alert'],
         required: [true, 'notifcation type is required'],
      },
      seen: {
         type: Boolean,
         default: false,
      },
   },
   {
      timestamps: true,
   }
)

module.exports = mongoose.model('Notification', notificationSchema)
