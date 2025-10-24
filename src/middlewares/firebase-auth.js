const firebaseAdmin = require('../../config/firebase')
const UserModel = require('../apis/user/model')
const {
   UnAuthorizedError,
   UnAcceptableError,
} = require('../utils/custom-errors')

module.exports = async (req, _res, next) => {
   req.user = null

   const allow =
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
   if (!allow)
      throw new UnAuthorizedError('You are not authorized to access this route')

   const token = req.headers.authorization.split(' ')[1]

   try {
      const decoded = await firebaseAdmin.auth().verifyIdToken(token)
      if (!decoded) {
         throw new UnAcceptableError('Invalid Token')
      }
      const user = await UserModel.findOne({ uid: decoded.uid })

      req.user = {
         ...decoded,
         _id: user._id,
         isAdmin: user.isAdmin,
         status: user.status,
         coins: user.coins,
      }
      next()
   } catch (err) {
      req.user = null
      next(new UnAcceptableError('Invalid Token'))
   }
}
