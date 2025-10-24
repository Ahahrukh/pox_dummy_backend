/* eslint-disable no-console */
const mongoose = require('mongoose')
const PoxModel = require('../../../src/apis/pox/model')
const { MONGO_URI } = require('../../../config/secrets.json')

const Update = async () => {
   try {
      await mongoose.connect(MONGO_URI)
      const poxes = await PoxModel.find({})
      await Promise.all(
         poxes.map(async (pox) => {
            if (pox.id_num == null) {
               const new_pox = await PoxModel.findByIdAndUpdate(
                  pox._id,
                  { $set: { id_num: +pox.id.slice(1) } },
                  { new: true, runValidators: true }
               )
               console.log(new_pox.id_num)
            }
         })
      )
      console.log('All Pox updated with new value "id_num"')
      process.exit(0)
   } catch (error) {
      console.error({ error })
      process.exit(1)
   }
}

Update()
