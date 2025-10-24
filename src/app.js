require('express-async-errors')
const express = require('express')
const cors = require('cors')
const xss = require('xss-clean')
const helmet = require('helmet')
const path = require('node:path')
const root = require('app-root-path')
const cron = require('node-cron')

const apiRouter = require('./apis')
const notFoundHandler = require('./middlewares/not-found-handler')
const errorHandler = require('./middlewares/error-handler')
const { UPDATE_POX_STATUS } = require('./utils/poxes-update')
const { NOTIFICATION } = require('./utils/geofence_notifications')

// initialize app
const app = express()

// cors Options
const corsOptions = {
   origin: [
      // development
      'http://localhost:3000',
      // staging
      'https://dev.ucpox.com',
      'https://dashdev.ucpox.com',
      // production
      'https://ucpox.com',
      'https://dash.ucpox.com',
   ],
   credentials: true,
   optionsSuccessStatus: 200,
}

// requests middlewares
app.use(express.json())
app.use(
   helmet.contentSecurityPolicy({
      'script-src': ["'self'"],
      'image-src': ["'self'"],
   })
)
app.use(xss())
app.use(cors(corsOptions))
app.use('/', express.static(path.resolve(root.path, 'public')))
app.use('/api/v3', apiRouter)

// error and 404 middleware
app.use(notFoundHandler)
app.use(errorHandler)

// node cron jobs
// runs every day at 00:00
cron.schedule('0 0 0 * * *', () => {
   UPDATE_POX_STATUS()
})

cron.schedule('0 */6 * * *', () => {
   NOTIFICATION()
})

module.exports = app
