const { StatusCodes } = require('http-status-codes')
const ProjectInfoModel = require('./model')
const { UnAuthorizedError } = require('../../utils/custom-errors')

module.exports.ALL_PROJECT_INFO = async (_req, res) => {
   const project_info = await ProjectInfoModel.find({})
   return res
      .status(StatusCodes.OK)
      .json({ project_info, nBits: project_info.length })
}

module.exports.SINGLE_PROJECT_INFO = async (req, res) => {
   const project_info = await ProjectInfoModel.findById(req.params.id)
   return res.status(StatusCodes.OK).json(project_info)
}

module.exports.CREATE_PROJECT_INFO = async (req, res) => {
   const { user, body } = req
   if (!user?.isAdmin) throw new UnAuthorizedError('Access denied')

   await ProjectInfoModel.create(body)
   return res
      .status(StatusCodes.CREATED)
      .json({ message: 'New project info has been created' })
}

module.exports.UPDATE_PROJECT_INFO = async (req, res) => {
   const { user, body, params } = req
   if (!user?.isAdmin) throw new UnAuthorizedError('Access denied')

   await ProjectInfoModel.findByIdAndUpdate(
      params.id,
      { $set: body },
      { new: true, runValidators: true }
   )
   return res.status(StatusCodes.OK).json({ message: 'Project info updated' })
}

module.exports.DELETE_PROJECT_INFO = async (req, res) => {
   const { user, params } = req
   if (!user?.isAdmin) throw new UnAuthorizedError('Access denied')

   await ProjectInfoModel.findByIdAndDelete(params.id)
   return res.status(StatusCodes.OK).json({ message: 'Project info deleted' })
}
