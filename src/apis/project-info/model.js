const mongoose = require('mongoose')
const validator = require('validator').default

const projectInfoSchema = new mongoose.Schema(
   {
      title: {
         type: String,
         required: [true, 'Please provide a title'],
      },
      location: {
         type: String,
         required: [true, 'Please provide a location address'],
      },
      position: {
         type: {
            lat: Number,
            lng: Number,
         },
         required: [true, 'Please provide the position'],
      },
      category: {
         type: String,
         enum: [
            'Road/Highway construction',
            'Metro/Railway Project',
            'Airport Project',
            'Shopping Complex',
            'Schools/College/University',
            'Hospital',
            'Others',
         ],
         required: [true, 'Please provide a valid category'],
      },
      details: {
         type: String,
      },
      more_info_url: {
         type: String,
         validate: {
            validator(v) {
               return validator.isURL(v)
            },
            message: (props) => `${props.value} is not a valid URL!`,
         },
      },
   },
   { timestamps: true }
)

module.exports = mongoose.model('project-info', projectInfoSchema)
