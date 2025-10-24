const { StatusCodes } = require('http-status-codes')
const UserModel = require('../user/model')
const PoxModel = require('../pox/model')
const firebaseAdmin = require('../../../config/firebase')
const { CHANGE_PASSWORD } = require('../../utils/firebase-requests')
const { UnAuthorizedError } = require('../../utils/custom-errors')
const { genUserId } = require('../../utils/gen-customIds')

module.exports.CHANGE_PASSWORD = async (req, res) => {
   const { uid } = req.user
   const { newPassword } = req.body

   const successful = await CHANGE_PASSWORD(uid, newPassword)

   if (!successful)
      return res
         .status(StatusCodes.INTERNAL_SERVER_ERROR)
         .json({ message: 'There was an error' })

   return res.status(StatusCodes.OK).json({ message: 'Password updated' })
}

module.exports.AUTH_USER = async (req, res) => {
   const decoded = await firebaseAdmin.auth().verifyIdToken(req.body.token)
   let user = await UserModel.findOne({ uid: decoded.uid })

   if (!user) {
      const allUsers = await UserModel.find({ isAdmin: false })
         .sort({ id: -1 })
         .exec()
      const lastRegUser = allUsers[0]
      const lastIdx = lastRegUser ? parseInt(lastRegUser.id, 10) : 0
      const id = genUserId(lastIdx)
      user = await UserModel.create({
         uid: decoded.uid,
         id,
         access_type: 'basic',
      })
   }

   if (user.status === 'blocked') {
      throw new UnAuthorizedError('Your account has been blocked')
   }

   res.status(StatusCodes.OK).json({ user })
}


module.exports.LOGIN_USER = async (req, res) => {
   const { email, password } = req.body
   const user = await UserModel.findOne({ email })
   if (!user) throw new UnAuthorizedError('Invalid email or password')
   // const isPasswordCorrect = await user.comparePassword(password)
   let isPasswordCorrect ; // Temporary until hashed passwords are implemented
   if(user.password === password){
      isPasswordCorrect = true
   } else {
      isPasswordCorrect = false
   }
   if (!isPasswordCorrect) throw new UnAuthorizedError('Invalid email or password')
   const decoded = await firebaseAdmin.auth().verifyIdToken(user.token)
   const token = await firebaseAdmin.auth().createCustomToken(decoded.uid)
   res.status(StatusCodes.OK).json({ token })
}

module.exports.DELETE_ACCOUNT = async (req, res) => {
   const { uid } = req.user

   await UserModel.findOneAndDelete({ uid })
   await firebaseAdmin.auth().deleteUser(uid)
   // const poxes = await PoxModel.find({ publishedBy: { uid } })
   // await Promise.all(
   //    poxes?.map(async (pox) =>
   //       Promise.all(
   //          pox.images.map(async ({ pathname }) => {
   //             await DELETE_IMAGES(pathname)
   //          })
   //       )
   //    )
   // )
   await PoxModel.deleteMany({ publishedBy: { uid } })

   res.status(StatusCodes.OK).json({ message: 'User deleted' })
}
