const savedPoxRouter = require('express').Router()
const {
   SAVED_POXES,
   TOGGLE_SAVE_POX,
   IS_SAVED,
   SAVED_POXES_PAGINATED,
} = require('./controllers')
const firebaseAuth = require('../../middlewares/firebase-auth')

savedPoxRouter.use(firebaseAuth)
savedPoxRouter.route('/').post(TOGGLE_SAVE_POX).get(SAVED_POXES)
savedPoxRouter.route('/paginated').get(SAVED_POXES_PAGINATED)
savedPoxRouter.route('/:id/is-saved').get(IS_SAVED)

module.exports = savedPoxRouter
