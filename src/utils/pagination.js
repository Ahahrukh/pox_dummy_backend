const { BadRequestError } = require('./custom-errors')

async function pagination(req, model, countQuery) {
   const { per_page = 10, page = 1 } = req.query

   if (typeof +per_page !== 'number' || typeof +page !== 'number')
      throw new BadRequestError('Enter a valid page number')
   if (+page < 1) throw new BadRequestError('Page number cannot be less than 1')
   if (+per_page < 1)
      throw new BadRequestError('Per page number cannot be less than 1')
   if (+per_page > 50) throw new BadRequestError('Max per page is 50')
   const skip = (+page - 1) * +per_page
   const limit = +per_page
   const total = await model.countDocuments(countQuery)
   const has_next_page = +page * +per_page < total
   const next_page = has_next_page ? +page + 1 : null

   return { per_page, page, skip, limit, total, has_next_page, next_page }
}

module.exports = pagination
