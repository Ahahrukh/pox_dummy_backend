const mongoose = require('mongoose')

const MessageSchema = new mongoose.Schema({
   author: {
      type: String,
      required: true,
   },
   content: {
      type: String,
      required: true,
   },
   content_type: {
      type: String,
      enum: ['file', 'text', 'deleted'],
      required: true,
   },
   meta: {
      uid: String,
      name: String,
      size: Number,
      file_type: String,
      pathname: String,
      url: String,
   },
   created_at: {
      type: Number,
      required: true,
   },
   author_actions: {
      enum: ['deleted'],
      type: [String],
      default: [],
   },
   receiver_actions: {
      enum: ['deleted'],
      type: [String],
      default: [],
   },
})

const ChatSchema = new mongoose.Schema({
   participants: {
      type: [String],
      required: true,
   },
   room: {
      type: String,
      unique: true,
      required: true,
   },
   messages: {
      type: [MessageSchema],
      default: [],
   },
   seen: {
      type: [String],
      default: [],
   },
   deleted: {
      type: [String],
      default: [],
   },
})

module.exports = mongoose.model('Chat', ChatSchema)
