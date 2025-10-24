const poxesNotesRouter = require('express').Router()
const firebaseAuth = require('../../middlewares/firebase-auth')
const {
   MY_NOTES,
   CREATE_NOTE,
   UPDATE_NOTE,
   HAS_NOTE,
   DELETE_NOTE,
   MY_NOTES_PAGINATED,
} = require('./controllers')

poxesNotesRouter.use(firebaseAuth)
poxesNotesRouter.route('/').get(MY_NOTES).post(CREATE_NOTE)
poxesNotesRouter.route('/paginated').get(MY_NOTES_PAGINATED)
poxesNotesRouter
   .route('/:id')
   .get(HAS_NOTE)
   .patch(UPDATE_NOTE)
   .delete(DELETE_NOTE)

module.exports = poxesNotesRouter
