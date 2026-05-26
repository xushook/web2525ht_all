const router = require('koa-router')()
var jwt = require('jsonwebtoken');  //引入token
const User = require('../model/userSchema')  //引入model里的user表
const Counter = require('../model/counterSchema')  //引入model里的counter表
const utils = require('../utils/utils')
router.prefix('/users')
//列表渲染 get 上传 POST 修改PUT/POST 删除delete
//如果是POST请求，获取前端发送的参数 ctx.request.body
//如果是GET请求，获取前端发送的参数 ctx.request.query
//ctx.body是返回给前端的数据
//方法的后面 第一个参数都是查询条件， 第二个参数基本都是返回条件
// {userPwd: 0} 作为返回条件; 0代表不返回; 1代表返回; {}或者null代表全部返回; 'userName userEmail'代表挑选返回
//$inc自增加  $or或者  $in包含  $all所有

//登录接口
router.post('/login', async (ctx, next) => {
    // console.log('ctx', ctx) 
    var { userName, userPwd } = ctx.request.body
    // console.log(userName, userPwd)
    try {
        //findOne第一个参数是查询的条件，第二个参数是指定返回的数据
        let res = await User.findOne({ userName, userPwd }, { userPwd: 0 })
        if (res) {
            let data = res._doc
            let token = jwt.sign({
                data: data
            }, 'xu', { expiresIn: '1h' });
            data.token = token  //将得到的token赋值到data对象里
            ctx.body = utils.success(res)
        }
    } catch (error) {
        console.log(error)
    }
})

//用户列表渲染
//如果是GET请求，获取前端发送的参数 ctx.request.query
router.get('/list', async (ctx, next) => {
    var { userName, userId, state } = ctx.request.query
    const { page, skipIndex } = utils.pager(ctx.request.query)  //处理分页
    try {
        let params = {};
        if (userId) params.userId = userId
        if (userName) params.userName = userName
        if (state && state != 0) params.state = state
        let query = User.find(params, { _id: 0, userPwd: 0 })
        let list = await query.skip(skipIndex).limit(page.pagesize)  //分页
        let total = await User.countDocuments(params)  //分页
        console.log('total', total)
        ctx.body = utils.success({ list, total })
    } catch (error) {
        console.log(error)
    }
})

//用户列表接口（新增、编辑）
//如果是POST请求，获取前端发送的参数 ctx.request.body
router.post('/operate', async (ctx, next) => {
    let { userId, userName, userEmail, mobile, job, state, roleList, deptId, active } = ctx.request.body
    console.log('11111', userId, userName, userEmail, mobile, job, state, roleList, deptId, active)
    try {
        //新增
        if (active == 'add') {
            //后端表单验证
            if (!userName || !mobile) {
                ctx.body = utils.fail('参数错误')
            }
            //防止重复出现相同电话或邮箱
            let res = await User.findOne({ $or: [{ mobile }, { userEmail }] }, '_id userName userEmail mobile')
            if (res) {
                ctx.body = utils.fail('不能有重复电话或邮箱')
            } else {
                //新增
                let doc = await Counter.findOneAndUpdate({ _id: 'userId' }, { $inc: { squence_value: 1 } }, { new: true })
                // console.log('doc', doc)
                let userres = new User({
                    userId: doc.squence_value,
                    userName: userName,
                    userPwd: '123456',
                    userEmail: userEmail,
                    mobile: mobile,
                    state: 1,
                    role: 1,
                    roleList: roleList,
                    job: job,
                    deptId: deptId
                })
                await userres.save()
                ctx.body = utils.success('新增成功')
            }
        } else {
            //编辑
            let res = await User.findOneAndUpdate({ userId }, { userName, userEmail, mobile, job, state, roleList, deptId })
            ctx.body = utils.success('更新成功')
        }
    } catch (error) {
        console.log(error)
    }
})

//用户删除/批量删除
router.post('/delete', async (ctx, next) => {
    var { userIds } = ctx.request.body
    console.log('userIds', userIds)
    try {
        let { modifiedCount } = await User.updateMany({ userId: { $in: userIds } }, { state: 2 })
        ctx.body = utils.success(`删除成功${modifiedCount}条`)
    } catch (error) {
        console.log(error)
    }
})
module.exports = router