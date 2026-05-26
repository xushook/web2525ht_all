const mongoose = require('mongoose');
const { Schema } = mongoose;

const echartsSchema = new Schema({
    name: String,
    height: Number,
    age: Number,
    qwe: [],
    time: { type: Date, default: Date.now },
    remark: String
});
module.exports = mongoose.model('echart', echartsSchema);