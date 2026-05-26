const router = require('koa-router')()
const Echart = require('../model/echartsSchema')
const utils = require('../utils/utils')
router.prefix('/echarts')

//用户列表渲染
//如果是GET请求，获取前端发送的参数 ctx.request.query
router.get('/list', async (ctx) => {
    try {
        let params = {};
        let res = await Echart.find(params)
        ctx.body = utils.success(res)
    } catch (error) {
        console.log(error)
    }
})

module.exports = router