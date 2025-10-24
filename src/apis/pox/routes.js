const poxRouter = require('express').Router()
const {
   allPoxes,
   singlePox,
   createPox,
   updatePox,
   deletePox,
   allPoxesStats,
   userPoxesStats,
   mapPoxes,
   allPoxesPaginated,
   singleMapPox,
} = require('./controllers')

const firebaseAuth = require('../../middlewares/firebase-auth')

// /api/v3/poxes
poxRouter.route('/').get(firebaseAuth, allPoxes).post(firebaseAuth, createPox)
poxRouter.route('/paginated').get(allPoxesPaginated)

// /api/v3/poxes/map
poxRouter.route('/map').get(mapPoxes)
poxRouter.route('/map/:id').get(singleMapPox)

// /api/v3/poxes/stats
poxRouter.get('/stats', allPoxesStats)

// /api/v3/poxes/stats/:id
poxRouter.get('/stats/:uid', userPoxesStats)

// /api/v3/poxes/:id
poxRouter
   .route('/:id')
   .get(firebaseAuth, singlePox)
   .patch(firebaseAuth, updatePox)
   .delete(firebaseAuth, deletePox)

module.exports = poxRouter
