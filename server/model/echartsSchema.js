const mongoose = require('mongoose')
const echartsSchema = mongoose.Schema({
    
    dataset: {
        source: []
    },
   
})
module.exports = mongoose.model('echart', echartsSchema);