const mongoose = require('mongoose');
const config = require('./index')
mongoose.connect(config.URL);
mongoose.connection.on('error', err => {
    console.log(`**********${err}**************`)
})
mongoose.connection.on('connected', () => console.log('connected'));
mongoose.connection.on('open', () => console.log('*******数据库连接成功**********'));
mongoose.connection.on('disconnected', () => console.log('disconnected'));
mongoose.connection.on('close', () => console.log('close'));