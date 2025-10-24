/* eslint-disable camelcase */
const { StatusCodes } = require('http-status-codes')
const PoxModel = require('../pox/model')
const UserModel = require('./model')
const { UnAuthorizedError } = require('../../utils/custom-errors')
const {
   GET_ALL_USERS,
   GET_USER,
   TOGGLE_DISABLE_USER,
   DELETE_USER,
   DELETE_IMAGES,
   ADD_NEW_USER,
   USER_BY_UID,
} = require('../../utils/firebase-requests')

module.exports.ALL_USERS = async (req, res) => {
   if (!req.user.isAdmin)
      throw new UnAuthorizedError('You are not authorized to access this page')

   const users = await GET_ALL_USERS()

   res.status(StatusCodes.OK).json({ users })
}

module.exports.SINGLE_USER = async (req, res) => {
   if (!req.user.isAdmin)
      throw new UnAuthorizedError('You are not authorized to access this page')

   const user = await GET_USER(req.params.uid)
   res.status(StatusCodes.OK).json({ user })
}

module.exports.TOGGLE_DISABLE_USER = async (req, res) => {
   if (!req.user.isAdmin)
      throw new UnAuthorizedError('You are not authorized to access this page')

   await TOGGLE_DISABLE_USER(req.params.uid, req.body.status)
   res.status(StatusCodes.OK).json({ message: 'User status updated' })
}

module.exports.DELETE_USER = async (req, res) => {
   if (!req.user.isAdmin)
      throw new UnAuthorizedError('You are not authorized to access this page')

   const poxes = await PoxModel.find({ publishedBy: { uid: req.params.uid } })

   // delete images
   await Promise.all(
      poxes.map(async (pox) => {
         await Promise.all(
            pox?.images.map(async (image) => {
               await DELETE_IMAGES(image)
            })
         )
      })
   )

   // delete all poxes with same ID
   await PoxModel.deleteMany({
      publishedBy: { uid: req.params.uid },
   })

   await UserModel.findOneAndDelete({ uid: req.params.uid })

   // delete user
   await DELETE_USER(req.params.uid)
   res.status(StatusCodes.OK).json({
      message: 'User and All their poxes has beend deleted',
   })
}

module.exports.UPDATE_USER = async (req, res) => {
   const { user, params, body } = req
   if (!user.isAdmin)
      throw new UnAuthorizedError('You are not authorized to access this page')

   await UserModel.findOneAndUpdate(
      { uid: params.uid },
      { $set: { ...body } },
      { runValidators: true }
   )

   res.status(StatusCodes.OK).json({
      message: 'User has been updated',
   })
}

module.exports.ALL_ADMINS = async (req, res) => {
   if (!req.user.isAdmin)
      throw new UnAuthorizedError('You are not authorized to access this page')

   const admins = await UserModel.find({ isAdmin: true })
   const filtered_admins = await Promise.all(
      admins.map((admin) =>
         USER_BY_UID(admin.uid).then((e) => ({
            id: admin.id,
            uid: admin.uid,
            email: e.email,
            displayName: e.displayName,
            photoURL: e.photoURL,
            type: admin.admin_type,
         }))
      )
   )

   res.status(StatusCodes.OK).json({
      data: filtered_admins,
      nBits: admins.length,
   })
}

module.exports.REGISTER_ADMIN = async (req, res) => {
   const { user, body } = req
   if (!user.isAdmin)
      throw new UnAuthorizedError('You are not authorized to access this page')

   const { uid } = await ADD_NEW_USER({ ...body, emailVerified: true })
   const admins = await UserModel.find({ isAdmin: true }).count()
   const next_id = 1000 + admins + 1
   await UserModel.create({
      uid,
      isAdmin: true,
      access_type: 'admin',
      admin_type: body.admin_type,
      id: next_id.toString().replace('1', 'A'),
   })

   res.status(StatusCodes.CREATED).json({
      message: 'Admin created successfully',
   })
}

module.exports.DEREGISTER_ADMIN = async (req, res) => {
   if (!req.user.isAdmin)
      throw new UnAuthorizedError('You are not authorized to access this page')

   await UserModel.findOneAndDelete({ uid: req.params.uid })
   await DELETE_USER(req.params.uid)

   res.status(StatusCodes.OK).json({
      message: 'Admin deleted',
   })
}
