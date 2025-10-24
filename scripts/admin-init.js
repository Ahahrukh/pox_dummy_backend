/* eslint-disable no-console */
const mongoose = require('mongoose')
const firebaseAdmin = require('../config/firebase')
const AdminModel = require('../src/apis/user/model')
const { MONGO_URI } = require('../config/secrets.json')

const admin = {
   email: 'admin@ucpox.com',
   password: 'Asdf@1234',
   displayName: 'Super Admin',
   emailVerified: true,
}

const storeAdminInMongoDB = async (uid) => {
   try {
      await mongoose.connect(MONGO_URI)
      const already_exist = await AdminModel.findOne({ uid })
      if (already_exist) return
      await AdminModel.create({
         uid,
         isAdmin: true,
         admin_type: 'super_admin',
         access_type: 'admin',
      })
   } catch (error) {
      console.error({ error })
      process.exit(1)
   }
}

const generate = () => {
   firebaseAdmin
      .auth()
      .getUserByEmail(admin.email)
      .then(async (e) => {
         await storeAdminInMongoDB(e.uid)
         console.info('Admin already exists')
         process.exit(0)
      })
      .catch((err) => {
         if (err.errorInfo.code === 'auth/user-not-found') {
            firebaseAdmin
               .auth()
               .createUser({ ...admin })
               .then(async (e) => {
                  await storeAdminInMongoDB(e.uid)
                  console.info('Admin created')
                  process.exit(0)
               })
         } else {
            console.error(err)
            process.exit(1)
         }
      })
}

generate()
