const mongoose = require('mongoose')

const poxSchema = new mongoose.Schema(
   {
      id: {
         type: Number,
         required: [true, 'Please provide geofence id'],
      },
      name: String,
      color: String,
      bounds: {
         type: [
            [Number, Number],
            [Number, Number],
         ],
         required: [true, 'Please provide geofence bounds'],
         _id: false,
      },
      layer_type: {
         type: String,
         enum: ['rectangle'],
         required: [true, 'layer_type is required'],
      },
      pox_type: {
         type: String,
         enum: ['Flat', 'Plot', 'Estab', 'All'],
         default: 'All',
      },
      creator_id: {
         type: String,
         required: [true, 'Please provide creator_id'],
      },
   },
   {
      timestamps: true,
   }
)

module.exports = mongoose.model('Geofence', poxSchema)
