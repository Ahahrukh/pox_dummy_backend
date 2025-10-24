# Documentation

## Requirements

1. Firebase Console Account for authentication and file storage [get here](https://console.firebase.google.com)
2. MongoDB account for database storage [get here](https://www.mongodb.com)

## How to include secrets

1. After creating a new MongoDB account, create a DB and get the DB string, will be used later on
2. After creating a new Firebase account and porject, get and download the ADMIN SDK json file which can be gotten in the 'service accounts' section in the project settings, will be used later on
3. Enable storage and authentication (google authentication and email&password mode) in the firebase console
4. Also get and store the 'SDK setup and configuration' found in the Project settings, It will be used in the frontend applications
5. Once you have all the important requirements, they will need to be stored at these location with these formats

'/config/secrets.json'
Create a secrets.json file and store the MongoDB string you got as

`json { "MONGO_URI": ...the string you got goes here... }`

'/config/firebase/serviceAccountKey.json'
The file you downloaded from firebase ADMIN SDK, rename it to 'serviceAccountKey.json' and put it in this location
DO NOT make any modifications to the content in the file

## Generate and Delete Admin account

Now that all required secrets have been put in place, time to generate the Admin credentials
To do that, run this command from your terminal

`shell node bin/admin-gen.js`

You will get either a 'Admin created' message or a 'Admin already exists'
The credentials used to create the Admin account can be located in the bin/admin-gen.js file, line 5-8
The password and displayName can be modified to suit your preference before creating the admin

To delete admin accounts, you can delete them directly in the firebase and mongoDB
Or you can run this command in your terminal

`shell node bin/admin-del.js`

## Starting the server

Depending on which service you are using, Vercel, Heroku, AWS
You can start the server in different ways, please go through the package.json scripts to see the available scripts that can be ran

However, the overall method to start the server would be

`shell node bin/www`

However if you are using a different runtime from node, such as pmp, then run.
Just know that the starting point of the application is 'bin/www'

`shell pmp bin/www`

You should see a 'Server running on port: _PORT NUMBER_'
Then you are good to go.

## More modfications

You can also make changes to the CORS to restrict access to only certain websites as a form of security
This can be modified in the src/app.js file line 19-28.
