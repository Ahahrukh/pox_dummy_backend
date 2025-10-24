const ChatModel = require('../apis/chats/model')

const getMessages = async (chatid) => {
   const chats = await ChatModel.findById(chatid)
   return chats.messages
}

const saveChat = async (data) => {
   const chats = await ChatModel.findById(data.chatid)
   chats.messages.push({ ...data })
   chats.seen = [data.author]
   await chats.save()
   return chats.messages
}

module.exports = { getMessages, saveChat }
