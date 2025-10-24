/* eslint-disable camelcase */
const { StatusCodes } = require('http-status-codes')
const GeoFenceModel = require('./model')
const PoxModel = require('../pox/model')

module.exports.ALL_GEOFENCES = async (req, res) => {
   const geofences = await GeoFenceModel.find({
      creator_id: req.user.uid,
   }).transform(async (response) => {
      if (response === null) return response
      const results = await Promise.all(
         response.map(async (e) => {
            const query = {
               'position.lat': { $gte: e.bounds[0][0], $lte: e.bounds[1][0] },
               'position.lng': { $gte: e.bounds[0][1], $lte: e.bounds[1][1] },
            }

            if (e.pox_type !== 'All') query.type = e.pox_type

            const poxes = await PoxModel.find(query)
               .select(
                  '_id id name type position activeFrom currency createdAt images pay_type publishedBy rent_cost sale_cost deposit_cost lease_cost lease_period status inactive_reason area isVerified'
               )
               .sort({ createdAt: 'desc' })
               .exec()
            return { ...e._doc, poxes }
         })
      )
      return results
   })
   return res
      .status(StatusCodes.OK)
      .json({ geofences, nBits: geofences.length })
}

module.exports.SINGLE_GEOFENCE = async (req, res) => {
   const { user, params } = req
   const geofence = await GeoFenceModel.findOne({
      creator_id: user.uid,
      id: params.fence_id,
   })
   return res.status(StatusCodes.OK).json({ geofence })
}

module.exports.CREATE_GEOFENCE = async (req, res) => {
   const { user, body } = req

   const total = await GeoFenceModel.find({
      creator_id: user.uid,
   }).count()

   const payload = { creator_id: user.uid, ...body }

   if (!body.name) payload.name = `Geofence ${total + 1}`

   await GeoFenceModel.create({
      ...payload,
   })
   return res.status(StatusCodes.CREATED).json({ message: 'Geofence created' })
}

module.exports.EDIT_GEOFENCE = async (req, res) => {
   const { user, body, params } = req
   await GeoFenceModel.findOneAndUpdate(
      { id: params.fence_id, creator_id: user.uid },
      { $set: { ...body } },
      { new: true }
   )
   return res.status(StatusCodes.OK).json({ message: 'Geofence updated' })
}

module.exports.DELETE_GEOFENCE = async (req, res) => {
   const { user, params } = req
   await GeoFenceModel.findOneAndDelete({
      id: params.fence_id,
      creator_id: user.uid,
   })
   return res.status(StatusCodes.OK).json({ message: 'Geofence deleted' })
}
