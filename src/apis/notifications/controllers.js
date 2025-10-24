/* eslint-disable no-return-await */
const { StatusCodes } = require('http-status-codes')
const NotificationsModel = require('./model')
const { BadRequestError } = require('../../utils/custom-errors')

module.exports.MY_NOTIFICATIONS = async (req, res) => {
   const { user, query } = req

   const page = query?.page ?? '0'

   const count = await NotificationsModel.find({
      for: user.uid,
      seen: false,
   }).count()

   const notifications = await NotificationsModel.find({
      for: user.uid,
      seen: false,
   })
      .sort({ createdAt: -1 })
      .skip(+page * 5)
      .limit(5)
      .exec()

   const res_body = {
      notifications,
      nBits: count,
   }

   if (count > +page * 5 + 5) res_body.nextPage = +page + 1

   res.status(StatusCodes.OK).json(res_body)
}

module.exports.UNREAD_NOTIFICATIONS = async (req, res) => {
   const { user } = req

   const count = await NotificationsModel.find({
      for: user.uid,
      seen: false,
   }).count()

   res.status(StatusCodes.OK).json(count)
}

module.exports.MARK_ALL_AS_READ = async (req, res) => {
   const { user } = req
   await NotificationsModel.updateMany(
      {
         for: user.uid,
         seen: false,
      },
      { $set: { seen: true } }
   )

   res.status(StatusCodes.OK).json({
      message: 'Success',
   })
}

module.exports.MARK_UNREAD_AS_READ = async (req, res) => {
   const { params, user } = req

   if (!params.id) throw BadRequestError('Notification ID is required')

   const notifications = await NotificationsModel.findOneAndUpdate(
      {
         _id: params.id,
         for: user.uid,
      },
      { $set: { seen: true } },
      { new: true }
   )

   res.status(StatusCodes.OK).json({
      message: 'Success',
      notifications,
   })
}
