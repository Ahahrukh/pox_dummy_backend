const notificationsRouter = require('express').Router()
const firebaseAuth = require('../../middlewares/firebase-auth')

const {
   MY_NOTIFICATIONS,
   MARK_UNREAD_AS_READ,
   UNREAD_NOTIFICATIONS,
   MARK_ALL_AS_READ,
} = require('./controllers')

notificationsRouter.use(firebaseAuth)
notificationsRouter.route('/').get(MY_NOTIFICATIONS)
notificationsRouter.route('/read/:id').patch(MARK_UNREAD_AS_READ)
notificationsRouter.route('/read-all').patch(MARK_ALL_AS_READ)
notificationsRouter.route('/unread').get(UNREAD_NOTIFICATIONS)

module.exports = notificationsRouter
