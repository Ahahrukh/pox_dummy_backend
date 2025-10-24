const mongoose = require('mongoose')

const savedPoxesSchema = new mongoose.Schema(
   {
      user_id: { type: String, required: [true, 'User ID is required'] },
      pox_id: { type: String, required: [true, 'Pox ID is required'] },
   },
   { timestamps: true }
)

module.exports = mongoose.model('saved-poxes', savedPoxesSchema)
