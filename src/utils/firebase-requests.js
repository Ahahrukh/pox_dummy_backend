/* eslint-disable no-shadow */
/* eslint-disable no-console */
const firebaseAdmin = require('../../config/firebase')
const UserModel = require('../apis/user/model')
const PoxModel = require('../apis/pox/model')

module.exports.GET_POX_USER = (uid) =>
   firebaseAdmin
      .auth()
      .getUser(uid)
      .then(async ({ uid, displayName, photoURL }) => {
         const user = await UserModel.findOne({ uid })
         return {
            id: user.id,
            uid,
            displayName,
            photoURL,
            status: user?.status,
         }
      })

module.exports.GET_USER = (uid) =>
   firebaseAdmin
      .auth()
      .getUser(uid)
      .then(
         async ({
            uid,
            email,
            displayName,
            photoURL,
            phoneNumber,
            disabled,
            metadata,
         }) => {
            const user = await UserModel.findOne({ uid })

            return {
               id: user.id,
               uid,
               email,
               displayName,
               photoURL,
               phoneNumber,
               disabled,
               status: user?.status,
               type: user?.access_type,
               since: new Date(metadata.creationTime).toLocaleDateString(
                  'en-us',
                  {
                     year: 'numeric',
                     month: 'short',
                  }
               ),
               coins: user?.coins,
               poxes_stats: {
                  total: await PoxModel.count({
                     publishedBy: { uid },
                     status: { $ne: 'blocked' },
                  }),
                  // total_active: await PoxModel.count({
                  //    publishedBy: { uid },
                  //    status: 'active',
                  // }),
                  // total_inactive: await PoxModel.count({
                  //    publishedBy: { uid },
                  //    status: 'inactive',
                  // }),
                  // flat_total: await PoxModel.count({
                  //    publishedBy: { uid },
                  //    type: 'Flat',
                  //    status: { $ne: 'blocked' },
                  // }),
                  // flat_active: await PoxModel.count({
                  //    publishedBy: { uid },
                  //    type: 'Flat',
                  //    status: 'active',
                  // }),
                  // flat_inactive: await PoxModel.count({
                  //    type: 'Flat',
                  //    status: 'inactive',
                  // }),
                  // plot_total: await PoxModel.count({
                  //    publishedBy: { uid },
                  //    type: 'Plot',
                  //    status: { $ne: 'blocked' },
                  // }),
                  // plot_active: await PoxModel.count({
                  //    publishedBy: { uid },
                  //    type: 'Plot',
                  //    status: 'active',
                  // }),
                  // plot_inactive: await PoxModel.count({
                  //    publishedBy: { uid },
                  //    type: 'Plot',
                  //    status: 'inactive',
                  // }),
                  // estab_total: await PoxModel.count({
                  //    publishedBy: { uid },
                  //    type: 'Estab',
                  //    status: { $ne: 'blocked' },
                  // }),
                  // estab_active: await PoxModel.count({
                  //    publishedBy: { uid },
                  //    type: 'Estab',
                  //    status: 'active',
                  // }),
                  // estab_inactive: await PoxModel.count({
                  //    publishedBy: { uid },
                  //    type: 'Estab',
                  //    status: 'inactive',
                  // }),
               },
            }
         }
      )
      .catch(console.error)

module.exports.GET_ALL_USERS = (maxResults = 1000) =>
   firebaseAdmin
      .auth()
      .listUsers(maxResults)
      .then(async ({ users }) =>
         (
            await Promise.all(
               users.map(
                  async ({
                     uid,
                     email,
                     emailVerified,
                     displayName,
                     photoURL,
                     phoneNumber,
                     disabled,
                     metadata,
                  }) => {
                     const user = await UserModel.findOne({ uid })

                     if (user && !user.isAdmin)
                        return {
                           id: user.id,
                           uid,
                           email,
                           emailVerified,
                           displayName,
                           photoURL,
                           phoneNumber,
                           disabled,
                           metadata,
                           status: user?.status,
                           type: user?.access_type,
                           isAdmin: user?.isAdmin,
                           coins: user?.coins,
                           since: new Date(
                              metadata.creationTime
                           ).toLocaleDateString('en-us', {
                              year: 'numeric',
                              month: 'short',
                           }),
                           poxes_stats: {
                              total: await PoxModel.count({
                                 publishedBy: { uid },
                                 status: { $ne: 'blocked' },
                              }),
                              total_active: await PoxModel.count({
                                 publishedBy: { uid },
                                 status: 'active',
                              }),
                              total_inactive: await PoxModel.count({
                                 publishedBy: { uid },
                                 status: 'inactive',
                              }),
                              flat_total: await PoxModel.count({
                                 publishedBy: { uid },
                                 type: 'Flat',
                                 status: { $ne: 'blocked' },
                              }),
                              flat_active: await PoxModel.count({
                                 publishedBy: { uid },
                                 type: 'Flat',
                                 status: 'active',
                              }),
                              flat_inactive: await PoxModel.count({
                                 type: 'Flat',
                                 status: 'inactive',
                              }),
                              plot_total: await PoxModel.count({
                                 publishedBy: { uid },
                                 type: 'Plot',
                                 status: { $ne: 'blocked' },
                              }),
                              plot_active: await PoxModel.count({
                                 publishedBy: { uid },
                                 type: 'Plot',
                                 status: 'active',
                              }),
                              plot_inactive: await PoxModel.count({
                                 publishedBy: { uid },
                                 type: 'Plot',
                                 status: 'inactive',
                              }),
                              estab_total: await PoxModel.count({
                                 publishedBy: { uid },
                                 type: 'Estab',
                                 status: { $ne: 'blocked' },
                              }),
                              estab_active: await PoxModel.count({
                                 publishedBy: { uid },
                                 type: 'Estab',
                                 status: 'active',
                              }),
                              estab_inactive: await PoxModel.count({
                                 publishedBy: { uid },
                                 type: 'Estab',
                                 status: 'inactive',
                              }),
                           },
                        }

                     return null
                  }
               )
            )
         ).filter((e) => e)
      )
      .catch(console.error)

module.exports.TOGGLE_DISABLE_USER = (uid, disabled) =>
   firebaseAdmin
      .auth()
      .updateUser(uid, { disabled })
      .then(() => true)
      .catch(console.error)

module.exports.CHANGE_PASSWORD = (uid, password) =>
   firebaseAdmin
      .auth()
      .updateUser(uid, { password })
      .then(() => true)
      .catch(console.error)

module.exports.DELETE_USER = (uid) =>
   firebaseAdmin
      .auth()
      .deleteUser(uid)
      .then(() => true)
      .catch(console.error)

module.exports.DELETE_IMAGES = (pathname) =>
   firebaseAdmin
      .storage()
      .bucket()
      .file(pathname)
      .delete()
      .then((e) => e)
      .catch(console.error)

module.exports.ADD_NEW_USER = (data) =>
   firebaseAdmin
      .auth()
      .createUser({ ...data })
      .then((e) => e)
      .catch(console.error)

module.exports.USER_BY_UID = (uid) =>
   firebaseAdmin
      .auth()
      .getUser(uid)
      .then((user) => user)
      .catch(console.error)
