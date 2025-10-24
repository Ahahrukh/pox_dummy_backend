/* eslint-disable camelcase */
const nodemailer = require('nodemailer')
const {
   EMAIL_SERVICE,
   EMAIL_PORT,
   EMAIL_USERNAME,
   EMAIL_PASSWORD,
} = require('../../config/secrets.json')

// async..await is not allowed in global scope, must use a wrapper
function send_mail(mail_config) {
   return new Promise((resolve, reject) => {
      const transporter = nodemailer.createTransport({
         host: EMAIL_SERVICE,
         port: EMAIL_PORT,
         secure: true, // use SSL
         auth: {
            user: EMAIL_USERNAME,
            pass: EMAIL_PASSWORD,
         },
      })

      // send mail with defined transport object
      transporter.sendMail(
         { from: `"UcPox" ${EMAIL_USERNAME}`, ...mail_config },
         (err, info) => {
            if (err) {
               return reject(err)
            }
            return resolve({ message: 'Email sent successfully', info })
         }
      )
   })
}

module.exports = send_mail
