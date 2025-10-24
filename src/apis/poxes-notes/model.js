const mongoose = require('mongoose')

const poxesNotesSchema = new mongoose.Schema(
   {
      user_id: { type: String, required: [true, 'User ID is required'] },
      pox_id: { type: String, required: [true, 'Pox ID is required'] },
      title: { type: String, required: [true, 'Title is required'] },
      description: {
         type: String,
         required: [true, 'Description is required'],
      },
   },
   { timestamps: true }
)

module.exports = mongoose.model('poxes-notes', poxesNotesSchema)
