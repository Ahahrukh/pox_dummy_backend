const authRouter = require('express').Router()
const { CHANGE_PASSWORD, AUTH_USER, DELETE_ACCOUNT, LOGIN_USER } = require('./controllers')
const firebaseAuth = require('../../middlewares/firebase-auth')

authRouter.post('/', AUTH_USER)
authRouter.post('/login_user', LOGIN_USER)
authRouter.post('/change-password', firebaseAuth, CHANGE_PASSWORD)
authRouter.delete('/delete-account', firebaseAuth, DELETE_ACCOUNT)

module.exports = authRouter
