const { StatusCodes } = require('http-status-codes')
const SavedPoxesModel = require('./model')
const PoxModel = require('../pox/model')
const { BadRequestError } = require('../../utils/custom-errors')
const pagination = require('../../utils/pagination')

module.exports.TOGGLE_SAVE_POX = async (req, res) => {
   const { user, body } = req
   const { pox_id } = body

   const savedPoxes = await SavedPoxesModel.findOne({
      user_id: user.uid,
      pox_id,
   })

   if (savedPoxes) {
      await SavedPoxesModel.deleteOne({ user_id: user.uid, pox_id })

      return res.status(StatusCodes.OK).json({ message: 'Pox Unsaved' })
   }

   const pox = await PoxModel.findById(pox_id)
   if (!pox) throw new BadRequestError('Enter a valid pox id')

   await SavedPoxesModel.create({ user_id: user.uid, pox_id })

   return res.status(StatusCodes.CREATED).json({ message: 'Pox Saved' })
}

module.exports.SAVED_POXES = async (req, res) => {
   const { uid } = req.user

   const rawSavedPoxes = await SavedPoxesModel.find({ user_id: uid })
   const savedPoxes = await Promise.all(
      rawSavedPoxes?.map(async ({ pox_id }) => {
         const pox = await PoxModel.findById(pox_id)
         return pox
      })
   )

   return res
      .status(StatusCodes.OK)
      .json({ saved_poxes: savedPoxes, nBits: savedPoxes.length })
}

module.exports.SAVED_POXES_PAGINATED = async (req, res) => {
   const { uid } = req.user
   const { showBlocked, status, isVerified, type } = req.query
   const query = { status: { $ne: 'blocked' }, user_id: uid }

   if (showBlocked) delete query.status
   if (status) query.status = status
   if (isVerified) query.isVerified = isVerified
   if (type) query.type = type

   const { skip, limit, has_next_page, next_page, total, page, per_page } =
      await pagination(req, SavedPoxesModel, query)

   const rawSavedPoxes = await SavedPoxesModel.find(query)
      .skip(skip)
      .limit(limit)
   const savedPoxes = await Promise.all(
      rawSavedPoxes?.map(async ({ pox_id }) => {
         const pox = await PoxModel.findById(pox_id)
         return pox
      })
   )

   return res.status(StatusCodes.OK).json({
      saved_poxes: savedPoxes,
      meta: { has_next_page, next_page, total, page, per_page },
   })
}

module.exports.IS_SAVED = async (req, res) => {
   const {
      user,
      params: { id: pox_id },
   } = req

   const savedPoxes = await SavedPoxesModel.findOne({
      user_id: user.uid,
      pox_id,
   })

   return res.status(StatusCodes.OK).json({ isSaved: !!savedPoxes })
}
