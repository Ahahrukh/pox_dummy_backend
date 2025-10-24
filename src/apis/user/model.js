const mongoose = require('mongoose')

const userSchema = new mongoose.Schema(
   {
      id: {
         type: String,
         unique: true,
      },
      uid: {
         type: String,
         required: true,
         unique: true,
      },
      isAdmin: {
         type: Boolean,
         default: false,
      },
      coins: {
         type: Number,
         default: 0,
      },
      password: {
         type: String,
         required: false,
      },
      token:{
         type: String,
         required: false
      },
      access_type: {
         type: String,
         enum: ['basic', 'premium', 'business', 'builder', 'admin'],
      },
      admin_type: {
         type: 'string',
         enum: ['super_admin', 'admin'],
      },
   },
   { timestamps: true }
)

module.exports = mongoose.model('User', userSchema)
