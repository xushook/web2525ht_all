const router = require('koa-router')()
const Echart = require('../model/echartSchema')
router.prefix('/users')

router.get('/', function (ctx, next) {
  ctx.body = 'this is a users response!'
})

router.get('/bar', function (ctx, next) {
  ctx.body = 'this is a users/bar response'
})

router.get('/echarts', async(ctx) => {
    let res = await Echart.find({ age: { $gte: 30 } })
    console.log('res', res);
    ctx.body = {
        data: res,
        msg: 'ok',
        statusCode: 200
    }
})

module.exports = router
