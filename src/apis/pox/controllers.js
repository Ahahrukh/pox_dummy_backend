const { StatusCodes } = require('http-status-codes')
const PoxModel = require('./model')
const UserModel = require('../user/model')
const { GET_USER, GET_POX_USER } = require('../../utils/firebase-requests')
const {
   UnAuthorizedError,
   BadRequestError,
} = require('../../utils/custom-errors')
const { genPoxId } = require('../../utils/gen-customIds')
const pagination = require('../../utils/pagination')

// search for all poxes and filter them if any filters used map page
module.exports.mapPoxes = async (req, res) => {
   const {
      publishedBy,
      ownership,
      type,
      plotConfig,
      roomConfig,
      saleType,
      facing,
      floor,
      area,
      rent,
      deposit,
      sale,
      lease,
      leasePeriod,
      turnover,
      postedSince,
      payType,
      bath,
      status,
      showBlocked,
      isVerified,
      bounds,
      currency,
   } = req.query
   let query = { status: { $ne: 'blocked' } }

   if (showBlocked) delete query.status
   if (publishedBy) query.publishedBy = { uid: publishedBy }
   if (ownership) query.ownership = ownership
   if (status) query.status = status
   if (isVerified) query.isVerified = isVerified
   if (type) query.type = type
   if (plotConfig) query.plot_config = plotConfig
   if (roomConfig) query.room_config = roomConfig
   if (saleType) query.sale_type = saleType
   if (facing) query.facing = facing
   if (floor) query.floor = floor
   if (payType) query.pay_type = payType
   if (bath) query.bath = bath
   if (currency) query.currency = currency
   if (postedSince) {
      const days = 1000 * 60 * 60 * 24 * postedSince
      const today = new Date().getTime()
      query.createdAt = {
         $gte: new Date(today - days),
      }
   }
   if (area) {
      const objData = JSON.parse(area)
      const [init, final] = objData

      const genAreaQuery = (unit = 'SQFTS') => {
         const conversion_factors = {
            SQFTS: 1,
            SQMS: 10.7639104,
            CENTS: 435.56,
            ACRES: 43560,
         }

         const area_query = {
            $gte: init / conversion_factors[unit],
         }

         if (final) {
            area_query.$lte = final / conversion_factors[unit]
         }

         return area_query
      }

      query = {
         ...query,
         $or: [
            { area_unit: 'SQFTS', area: genAreaQuery('SQFTS') },
            { area_unit: 'SQMS', area: genAreaQuery('SQMS') },
            { area_unit: 'CENTS', area: genAreaQuery('CENTS') },
            { area_unit: 'ACRES', area: genAreaQuery('ACRES') },
         ],
      }
   }
   if (bounds) {
      const [sw, ne] = JSON.parse(bounds)
      query = {
         ...query,
         'position.lat': { $gte: sw[0], $lte: ne[0] },
         'position.lng': { $gte: sw[1], $lte: ne[1] },
      }
   }

   // range queries
   const rangeQueryObj = (queryJson) => {
      const objData = JSON.parse(queryJson)
      const [init, final] = objData
      const queryObj = { $gte: init }
      if (final) queryObj.$lte = final
      return queryObj
   }

   if (rent) query.rent_cost = rangeQueryObj(rent)
   if (deposit) query.deposit_cost = rangeQueryObj(deposit)
   if (lease) query.lease_cost = rangeQueryObj(lease)
   if (leasePeriod) query.lease_period = rangeQueryObj(leasePeriod)
   if (turnover) query.turnover_cost = rangeQueryObj(turnover)
   if (sale) query.sale_cost = rangeQueryObj(sale)

   const { skip, limit, total, has_next_page, next_page, page, per_page } =
      await pagination(req, PoxModel, query)

   const poxes = await PoxModel.find(query)
      .select(
         '_id id name type position activeFrom currency createdAt images pay_type publishedBy rent_cost sale_cost deposit_cost lease_cost lease_period status inactive_reason area isVerified'
      )
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: 'desc' })
      .exec()

   res.status(StatusCodes.OK).json({
      poxes,
      nBits: poxes.length,
      meta: { next_page, has_next_page, total, page, per_page },
   })
}

// search for all dashboard
module.exports.allPoxes = async (req, res) => {
   const { showBlocked, publishedBy, ownership, status, isVerified, type } =
      req.query
   const query = { status: { $ne: 'blocked' } }

   if (showBlocked) delete query.status
   if (publishedBy) query.publishedBy = { uid: publishedBy }
   if (ownership) query.ownership = ownership
   if (status) query.status = status
   if (isVerified) query.isVerified = isVerified
   if (type) query.type = type

   const poxes = await PoxModel.find(query).sort({ createdAt: 'desc' }).exec()

   if (!publishedBy) {
      // if publishedBy is not provide, fecth user info for each user
      const pPoxes = await Promise.all(
         poxes?.map(async (pox) => {
            const publisher = await GET_USER(pox.publishedBy.uid)
            // eslint-disable-next-line no-param-reassign
            pox.publishedBy = publisher
            return pox
         })
      )
      return res.status(StatusCodes.OK).json({
         poxes: pPoxes,
         nBits: pPoxes.length,
      })
   }

   return res.status(StatusCodes.OK).json({
      poxes,
      nBits: poxes.length,
   })
}

// search for all dashboard
module.exports.allPoxesPaginated = async (req, res) => {
   const { showBlocked, publishedBy, ownership, status, isVerified, type } =
      req.query
   const query = { status: { $ne: 'blocked' } }

   if (showBlocked) delete query.status
   if (publishedBy) query.publishedBy = { uid: publishedBy }
   if (ownership) query.ownership = ownership
   if (status) query.status = status
   if (isVerified) query.isVerified = isVerified
   if (type) query.type = type

   const { skip, limit, total, has_next_page, next_page, page, per_page } =
      await pagination(req, PoxModel, query)

   const poxes = await PoxModel.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: 'desc' })
      .exec()

   if (!publishedBy) {
      // if publishedBy is not provide, fecth user info for each user
      const pPoxes = await Promise.all(
         poxes?.map(async (pox) => {
            const publisher = await GET_USER(pox.publishedBy.uid)
            // eslint-disable-next-line no-param-reassign
            pox.publishedBy = publisher
            return pox
         })
      )
      return res.status(StatusCodes.OK).json({
         poxes: pPoxes,
         meta: { next_page, has_next_page, total, page, per_page },
      })
   }

   return res.status(StatusCodes.OK).json({
      poxes,
      meta: { next_page, has_next_page, total, page, per_page },
   })
}

// search for a single pox using its unique identifier
module.exports.singleMapPox = async (req, res) => {
   const pox = await PoxModel.findOne({ id: req.params.id }).select(
      '-contact_number -contact_name -contact_number_cc -activeFrom -inactive_reason -updatedAt -__v -id_num'
   )
   if (!pox)
      return res
         .status(StatusCodes.NOT_FOUND)
         .json({ message: 'Pox Not Found' })

   const publisher = await GET_POX_USER(pox?.publishedBy?.uid)
   // eslint-disable-next-line no-param-reassign
   pox.publishedBy = publisher

   return res.status(StatusCodes.OK).json({ pox })
}

// search for a single pox using its unique identifier
module.exports.singlePox = async (req, res) => {
   const pox = await PoxModel.findOne({ id: req.params.id })

   if (!pox)
      return res
         .status(StatusCodes.NOT_FOUND)
         .json({ message: 'Pox Not Found' })

   const publisher = await GET_USER(pox?.publishedBy?.uid)
   // eslint-disable-next-line no-param-reassign
   pox.publishedBy = publisher

   return res.status(StatusCodes.OK).json({ pox })
}

// create a new pox, if the user is authorized to create it
module.exports.createPox = async (req, res) => {
   const { user, body } = req

   if (
      !body?.position?.lat ||
      !body?.position?.lng ||
      typeof body?.position?.lat !== 'number' ||
      typeof body?.position?.lng !== 'number'
   ) {
      throw new BadRequestError('Please provide a valid location')
   }

   const allPoxes = await PoxModel.find({ type: body.type })
      .sort({ id_num: 'desc' })
      .exec()

   const lastCrPox = allPoxes[0]
   const lstID = lastCrPox ? parseInt(lastCrPox.id_num, 10) : 0
   const id = genPoxId(body.type, lstID)

   const poxBody = user.isAdmin
      ? { ...body, activeFrom: Date.now(), id, id_num: lstID + 1 }
      : {
           ...body,
           activeFrom: Date.now(),
           id,
           id_num: lstID + 1,
           publishedBy: { uid: user.uid },
        }

   await PoxModel.create(poxBody)
   await UserModel.findByIdAndUpdate(user._id, { coins: user.coins + 100 })

   return res
      .status(StatusCodes.CREATED)
      .json({ message: 'Property successfully created' })
}

// delete an exsiting pox, if the user is authorized to delete it
module.exports.deletePox = async (req, res) => {
   const { user, params } = req

   const option = { id: params.id }
   if (!user.isAdmin) option.publishedBy = { uid: user.uid }

   const pox = await PoxModel.findOneAndDelete({ ...option })
   if (!pox)
      throw new UnAuthorizedError('You are not authorized to access this route')
   // await Promise.all(
   //    pox?.images.map(async ({ pathname }) => {
   //       await DELETE_IMAGES(pathname)
   //    })
   // )

   res.status(StatusCodes.OK).json({ message: 'Property successfully deleted' })
}

// update an exsiting pox, if the user is authorized to update it
module.exports.updatePox = async (req, res) => {
   const { user, params, body } = req

   const newPoxData = { ...body }
   const option = { id: params.id }
   if (!user.isAdmin) option.publishedBy = { uid: user.uid }

   if (body?.status === 'active') {
      newPoxData.activeFrom = Date.now()
   }

   if (body?.status === 'inactive') {
      newPoxData.inactiveFrom = Date.now()
   }

   if (body?.id?.slice(0, 1) !== body?.type?.slice(0, 1)) {
      const allPoxes = await PoxModel.find({ type: body.type })
         .sort({ id_num: 'desc' })
         .exec()

      const lastCrPox = allPoxes[0]
      const lstID = lastCrPox ? parseInt(lastCrPox.id_num, 10) : 0
      const id = genPoxId(body.type, lstID)
      newPoxData.id = id
      newPoxData.id_num = lstID + 1
   }

   const pox = await PoxModel.findOneAndUpdate(
      { ...option },
      { $set: newPoxData },
      { new: true }
   )
   if (!pox)
      throw new UnAuthorizedError('You are not authorized to access this route')

   res.status(StatusCodes.OK).json({
      message: 'Property successfully updated',
      pox,
   })
}

// get general poxes statistics
module.exports.allPoxesStats = async (_req, res) => {
   const stats = {
      total: await PoxModel.count({ status: { $ne: 'blocked' } }),
      total_active: await PoxModel.count({ status: 'active' }),
      total_inactive: await PoxModel.count({ status: 'inactive' }),
      flat_total: await PoxModel.count({
         type: 'Flat',
         status: { $ne: 'blocked' },
      }),
      flat_active: await PoxModel.count({
         type: 'Flat',
         status: 'active',
      }),
      flat_inactive: await PoxModel.count({
         type: 'Flat',
         status: 'inactive',
      }),
      flat_sold: await PoxModel.count({
         type: 'Flat',
         status: 'inactive',
         inactive_reason: 'sold_out',
      }),
      plot_total: await PoxModel.count({
         type: 'Plot',
         status: { $ne: 'blocked' },
      }),
      plot_active: await PoxModel.count({
         type: 'Plot',
         status: 'active',
      }),
      plot_inactive: await PoxModel.count({
         type: 'Plot',
         status: 'inactive',
      }),
      plot_sold: await PoxModel.count({
         type: 'Plot',
         status: 'inactive',
         inactive_reason: 'sold_out',
      }),
      estab_total: await PoxModel.count({
         type: 'Estab',
         status: { $ne: 'blocked' },
      }),
      estab_active: await PoxModel.count({
         type: 'Estab',
         status: 'active',
      }),
      estab_inactive: await PoxModel.count({
         type: 'Estab',
         status: 'inactive',
      }),
      estab_sold: await PoxModel.count({
         type: 'Estab',
         status: 'inactive',
         inactive_reason: 'sold_out',
      }),
      total_blocked: await PoxModel.count({
         status: 'blocked',
      }),
   }

   res.status(StatusCodes.OK).json({ stats })
}

// individual user poxes statistics
module.exports.userPoxesStats = async (req, res) => {
   const { uid } = req.params

   const stats = {
      total: await PoxModel.count({
         publishedBy: { uid },
         status: { $ne: 'blocked' },
      }),
      total_active: await PoxModel.count({
         publishedBy: { uid },
         status: 'active',
      }),
      total_inactive: await PoxModel.count({
         publishedBy: { uid },
         status: 'inactive',
      }),
      flat_total: await PoxModel.count({
         publishedBy: { uid },
         type: 'Flat',
         status: { $ne: 'blocked' },
      }),
      flat_active: await PoxModel.count({
         publishedBy: { uid },
         type: 'Flat',
         status: 'active',
      }),
      flat_inactive: await PoxModel.count({
         publishedBy: { uid },
         type: 'Flat',
         status: 'inactive',
      }),
      flat_sold: await PoxModel.count({
         publishedBy: { uid },
         type: 'Flat',
         status: 'inactive',
         inactive_reason: 'sold_out',
      }),
      plot_total: await PoxModel.count({
         publishedBy: { uid },
         type: 'Plot',
         status: { $ne: 'blocked' },
      }),
      plot_active: await PoxModel.count({
         publishedBy: { uid },
         type: 'Plot',
         status: 'active',
      }),
      plot_inactive: await PoxModel.count({
         publishedBy: { uid },
         type: 'Plot',
         status: 'inactive',
      }),
      plot_sold: await PoxModel.count({
         publishedBy: { uid },
         type: 'Plot',
         status: 'inactive',
         inactive_reason: 'sold_out',
      }),
      estab_total: await PoxModel.count({
         publishedBy: { uid },
         type: 'Estab',
         status: { $ne: 'blocked' },
      }),
      estab_active: await PoxModel.count({
         publishedBy: { uid },
         type: 'Estab',
         status: 'active',
      }),
      estab_inactive: await PoxModel.count({
         publishedBy: { uid },
         type: 'Estab',
         status: 'inactive',
      }),
      estab_sold: await PoxModel.count({
         publishedBy: { uid },
         type: 'Estab',
         status: 'inactive',
         inactive_reason: 'sold_out',
      }),
      total_owned: await PoxModel.count({
         publishedBy: { uid },
         status: { $ne: 'blocked' },
         ownership: true,
      }),
      flat_owned: await PoxModel.count({
         publishedBy: { uid },
         type: 'Flat',
         status: { $ne: 'blocked' },
         ownership: true,
      }),
      plot_owned: await PoxModel.count({
         publishedBy: { uid },
         type: 'Plot',
         status: { $ne: 'blocked' },
         ownership: true,
      }),
      estab_owned: await PoxModel.count({
         publishedBy: { uid },
         type: 'Estab',
         status: { $ne: 'blocked' },
         ownership: true,
      }),
   }

   res.status(StatusCodes.OK).json({ stats })
}
