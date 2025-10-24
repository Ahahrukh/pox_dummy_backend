module.exports.genUserId = (currIdx) => {
   const format = '00000'
   const newId = parseInt(format, 10) + currIdx + 1
   const newIdString = newId.toString()
   return format.slice(newIdString.length) + newIdString
}

module.exports.genPoxId = (type, currIdx) => {
   const initial = type.slice(0, 1)
   const format = 100000

   return (format + currIdx + 1).toString().replace('1', initial)
}
