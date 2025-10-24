const { v4: uuid } = require('uuid')
const { GET_USER } = require('../../utils/firebase-requests')
const ChatModel = require('./model')
const {
   BadRequestError,
   UnAuthorizedError,
} = require('../../utils/custom-errors')

module.exports.GET_CONTACTS = async (req, res) => {
   const { uid } = req.user
   const contacts = await ChatModel.find({ participants: { $in: uid } })
      .select('participants seen deleted')
      .transform(async (response) => {
         if (response === null) return response

         const results = await Promise.all(
            response.map(async (e) => {
               const contactId = e.participants.find((f) => f !== uid)

               if (!contactId) return null
               if (e.deleted.includes(uid)) return null

               const contact = (await GET_USER(contactId)) ?? null

               const unread = e.seen.length > 0 ? !e.seen.includes(uid) : false
               return {
                  chatid: e._id,
                  contact: contact
                     ? {
                          displayName: contact?.displayName,
                          photoURL: contact?.photoURL,
                       }
                     : null,
                  unread,
               }
            })
         )
         return results.filter((e) => e)
      })

   res.status(200).json(contacts)
}

module.exports.CREATE_CHAT = async (req, res) => {
   const { uid } = req.user
   const { contactid, initialMessage } = req.body

   let contact = (await GET_USER(contactid)) ?? null
   contact = contact
      ? {
           displayName: contact.displayName,
           photoURL: contact.photoURL,
        }
      : null

   const existing_chat = await ChatModel.findOne({
      $or: [
         { participants: [uid, contactid] },
         { participants: [contactid, uid] },
      ],
   })

   if (existing_chat) {
      existing_chat.deleted = []
      existing_chat.messages.push(initialMessage)
      existing_chat.save()

      return res.status(200).json({
         roomid: existing_chat.room,
         messages: existing_chat.messages,
         chatid: existing_chat._id,
         contact,
      })
   }

   const chat = await ChatModel.create({
      room: uuid(),
      participants: [uid, contactid],
      seen: [uid],
   })

   chat.messages.push(initialMessage)
   chat.save()

   return res.status(201).json({
      roomid: chat.room,
      messages: chat.messages,
      chatid: chat._id,
      contact,
   })
}

module.exports.GET_CHATS = async (req, res) => {
   const { uid } = req.user
   const { chatid } = req.params
   const chats = await ChatModel.findById(chatid)
      .select('room messages participants seen')
      .transform(async (response) => {
         if (response === null) return response
         const contactId = response.participants.find((e) => e !== uid)
         let contact = (await GET_USER(contactId)) ?? null
         contact = contact
            ? {
                 displayName: contact?.displayName,
                 photoURL: contact?.photoURL,
              }
            : null
         return {
            chatid: response._id,
            roomid: response.room,
            room: response.room,
            messages: response.messages,
            contact,
         }
      })

   res.status(200).json(chats)
}

module.exports.UPDATE_CHAT = async (req, res) => {
   const { uid } = req.user
   const { chatid } = req.params
   const chats = await ChatModel.findById(chatid)
   if (!chats.seen.includes(uid)) {
      chats.seen.push(uid)
   }
   await chats.save()

   res.status(200).json({ message: 'updated' })
}

module.exports.UNREAD_CHATS = async (req, res) => {
   const { uid } = req.user
   const unread = await ChatModel.count({
      participants: { $in: uid },
      seen: { $nin: uid, $exists: true, $ne: [] },
      deleted: [],
   })

   res.status(200).json(unread)
}

module.exports.DELETE_CHAT = async (req, res) => {
   const { chatid } = req.params

   if (!chatid) throw new BadRequestError('Chat ID is required')
   const chat = await ChatModel.findById(chatid)

   if (!chat.participants.includes(req.user.uid))
      throw new UnAuthorizedError('You are not authorized to delete this chat')

   const messages = chat.messages.map((e) => {
      if (e.author === req.user.uid) {
         const is_deleted = e.author_actions.find((f) => f === 'deleted')
         if (!is_deleted) {
            e.author_actions.push('deleted')
         }
      } else {
         const is_deleted = e.receiver_actions.find((f) => f === 'deleted')
         if (!is_deleted) {
            e.receiver_actions.push('deleted')
         }
      }
      return e
   })
   chat.messages = messages
   chat.deleted.push(req.user.uid)
   chat.save()

   res.status(200).json({ message: 'deleted' })
}

module.exports.DELETE_CHAT_MESSAGE = async (req, res) => {
   const { chatid } = req.params
   const { messageids } = req.query
   const { uid } = req.user

   if (!chatid) throw new BadRequestError('Chat ID is required')
   if (!messageids) throw new BadRequestError('Message ID is required')

   const chat = await ChatModel.findById(chatid)
   if (!chat.participants.includes(uid))
      throw new UnAuthorizedError('You are not authorized to delete this chat')

   const ids = JSON.parse(messageids)

   const messages = chat.messages.map((e) => {
      if (e.author === uid) {
         const is_deleted = e.author_actions.find((f) => f === 'deleted')
         if (ids.includes(e._id.toString()) && !is_deleted) {
            const time_diff = Date.now() - e.created_at
            // Less than 5 mins
            if (time_diff < 1000 * 60 * 5) {
               // clear the message from db
               return null
            }

            // Within 2 hours
            if (time_diff <= 1000 * 60 * 60 * 2) {
               e.content = 'This message was deleted'
               e.content_type = 'deleted'
            }

            // More than 2 hours
            if (time_diff > 1000 * 60 * 60 * 2) {
               // do nothing
            }

            e.author_actions.push('deleted')
         }
      } else {
         const is_deleted = e.receiver_actions.find((f) => f === 'deleted')
         if (ids.includes(e._id.toString()) && !is_deleted) {
            e.receiver_actions.push('deleted')
         }
      }
      return e
   })

   chat.messages = messages.filter((e) => e !== null)
   await chat.save()

   return res.status(200).json({ message: 'deleted' })
}
