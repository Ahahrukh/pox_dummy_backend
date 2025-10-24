const userRouter = require('express').Router()
const firebaseAuth = require('../../middlewares/firebase-auth')
const {
   ALL_USERS,
   SINGLE_USER,
   TOGGLE_DISABLE_USER,
   DELETE_USER,
   UPDATE_USER,
   REGISTER_ADMIN,
   DEREGISTER_ADMIN,
   ALL_ADMINS,
} = require('./controllers')

userRouter.use(firebaseAuth)
userRouter.get('/', ALL_USERS)
userRouter.route('/admin').post(REGISTER_ADMIN).get(ALL_ADMINS)
userRouter.route('/admin/:uid').delete(DEREGISTER_ADMIN)
userRouter
   .route('/:uid')
   .get(SINGLE_USER)
   .delete(DELETE_USER)
   .patch(UPDATE_USER)
userRouter.route('/:uid/toggle-disable').patch(TOGGLE_DISABLE_USER)

module.exports = userRouter
