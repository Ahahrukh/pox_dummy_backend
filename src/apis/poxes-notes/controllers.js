const { StatusCodes } = require('http-status-codes')
const PoxesNotesModel = require('./model')
const PoxModel = require('../pox/model')
const pagination = require('../../utils/pagination')
const { BadRequestError } = require('../../utils/custom-errors')

module.exports.CREATE_NOTE = async (req, res) => {
   const { uid } = req.user
   const { pox_id, title, description } = req.body

   const pox = await PoxModel.findById(pox_id)
   if (!pox) throw new BadRequestError('Enter a valid pox id')

   const pox_note = await PoxesNotesModel.create({
      user_id: uid,
      pox_id,
      title,
      description,
   })

   return res.status(StatusCodes.CREATED).json({ pox_note })
}

module.exports.UPDATE_NOTE = async (req, res) => {
   const { uid } = req.user
   const { title, description } = req.body
   const { id: pox_id } = req.params

   const pox = await PoxModel.findById(pox_id)
   if (!pox) throw new BadRequestError('Enter a valid pox id')

   const pox_note = await PoxesNotesModel.findOneAndUpdate(
      { user_id: uid, pox_id },
      { title, description },
      { new: true }
   )

   return res.status(StatusCodes.OK).json({ pox_note })
}

module.exports.MY_NOTES = async (req, res) => {
   const { uid } = req.user

   const raw_notes = await PoxesNotesModel.find({ user_id: uid })

   const notes = await Promise.all(
      raw_notes.map(async (note) => {
         const pox = await PoxModel.findById(note.pox_id)
         return { ...note._doc, pox } // eslint-disable-line no-underscore-dangle, max-len
      })
   )

   return res.status(StatusCodes.OK).json({ notes, nBits: notes.length })
}

module.exports.MY_NOTES_PAGINATED = async (req, res) => {
   const { uid } = req.user

   const { skip, limit, total, has_next_page, next_page, page, per_page } =
      await pagination(req, PoxesNotesModel, { user_id: uid })

   const raw_notes = await PoxesNotesModel.find({ user_id: uid })
      .skip(skip)
      .limit(limit)

   const notes = await Promise.all(
      raw_notes.map(async (note) => {
         const pox = await PoxModel.findById(note.pox_id).select(
            '_id id name type'
         )
         return { ...note._doc, pox } // eslint-disable-line no-underscore-dangle, max-len
      })
   )

   return res
      .set('x-total-count', total)
      .status(StatusCodes.OK)
      .json({
         notes,
         meta: { next_page, has_next_page, total, page, per_page },
      })
}

module.exports.HAS_NOTE = async (req, res) => {
   const {
      user,
      params: { id: pox_id },
   } = req

   const pox_note = await PoxesNotesModel.findOne({
      user_id: user.uid,
      pox_id,
   })

   return res.status(StatusCodes.OK).json({ pox_note })
}

module.exports.DELETE_NOTE = async (req, res) => {
   const { uid } = req.user
   const { id: pox_id } = req.params

   const pox = await PoxModel.findById(pox_id)
   if (!pox) throw new BadRequestError('Enter a valid pox id')

   await PoxesNotesModel.deleteOne({ user_id: uid, pox_id })
   return res.status(StatusCodes.OK).json({ message: 'Deleted successfully' })
}
