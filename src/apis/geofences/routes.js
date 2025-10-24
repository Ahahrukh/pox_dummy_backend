const geoFenceRouter = require('express').Router()
const firebaseAuth = require('../../middlewares/firebase-auth')
const {
   ALL_GEOFENCES,
   CREATE_GEOFENCE,
   DELETE_GEOFENCE,
   EDIT_GEOFENCE,
   SINGLE_GEOFENCE,
} = require('./controllers')

geoFenceRouter.use(firebaseAuth)
geoFenceRouter.route('/').get(ALL_GEOFENCES).post(CREATE_GEOFENCE)
geoFenceRouter
   .route('/:fence_id')
   .get(SINGLE_GEOFENCE)
   .patch(EDIT_GEOFENCE)
   .delete(DELETE_GEOFENCE)

module.exports = geoFenceRouter
