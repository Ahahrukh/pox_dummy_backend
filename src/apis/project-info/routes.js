const projectInfoRouter = require('express').Router()
const firebaseAuth = require('../../middlewares/firebase-auth')
const {
   ALL_PROJECT_INFO,
   CREATE_PROJECT_INFO,
   UPDATE_PROJECT_INFO,
   DELETE_PROJECT_INFO,
   SINGLE_PROJECT_INFO,
} = require('./controllers')

projectInfoRouter.route('/').get(ALL_PROJECT_INFO)
projectInfoRouter.route('/:id').get(SINGLE_PROJECT_INFO)

projectInfoRouter.use(firebaseAuth)
projectInfoRouter.route('/').post(CREATE_PROJECT_INFO)
projectInfoRouter
   .route('/:id')
   .patch(UPDATE_PROJECT_INFO)
   .delete(DELETE_PROJECT_INFO)

module.exports = projectInfoRouter
