const chatsRouter = require('express').Router()
const firebaseAuth = require('../../middlewares/firebase-auth')
const {
   CREATE_CHAT,
   GET_CONTACTS,
   GET_CHATS,
   UPDATE_CHAT,
   UNREAD_CHATS,
   DELETE_CHAT,
   DELETE_CHAT_MESSAGE,
} = require('./controllers')

chatsRouter.use(firebaseAuth)
chatsRouter.post('/', CREATE_CHAT)
chatsRouter.get('/contacts', GET_CONTACTS)
chatsRouter.get('/unread', UNREAD_CHATS)
chatsRouter
   .route('/:chatid')
   .get(GET_CHATS)
   .patch(UPDATE_CHAT)
   .delete(DELETE_CHAT)
chatsRouter.route('/:chatid/delete-messages').delete(DELETE_CHAT_MESSAGE)

module.exports = chatsRouter
