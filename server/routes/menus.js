const router = require('koa-router')()
const Menu = require('../model/menuSchema')  //引入model里的menu表
const utils = require('../utils/utils')
router.prefix('/menu')

//菜单列表渲染
router.get('/list', async (ctx, next) => {
    var { menuName, menuState } = ctx.request.query
    try {
        let params = {};
        if (menuName) params.menuName = { $regex: menuName }  //模糊查询
        if (menuState) params.menuState = menuState
        let rootlist = await Menu.find(params).lean()  //Menu.find(params)目前是一个mongodb文档，lean将其变为对象，而后才能形成树型数组
        let res = utils.TreeMenuList(rootlist)  //把普通数组转化为树形结构
        console.log('res=>', res)
        ctx.body = utils.success(res)
    } catch (error) {
        console.log(error)
    }
})

//菜单列表接口（创建、新增、编辑）
router.post('/operate', async (ctx, next) => {
    const params = ctx.request.body
    //console.log('params=>', params)  //在后端打印出 创建时点击提交是否成功
    const { menuName, active, _id } = params
    if (active == 'create') {  //创建
        if (!menuName) {  //验证前端是否填写
            ctx.body = utils.fail('参数错误')
        }
        //防止重复出现相同电话或邮箱
        let res = await Menu.findOne({ $or: [{ menuName }] }, '_id menuName')
        if (res) {
            ctx.body = utils.fail('菜单已存在，请重新填写')
            return
        } else {
            let res = await Menu.create(params)
            ctx.body = utils.success('菜单创建成功')
        }
    } else if (active == 'add') {
        let res = await Menu.create(params)
        ctx.body = utils.success('菜单新增成功')

    } else {
        let res = await Menu.findOneAndUpdate({ _id }, params)
        ctx.body = utils.success('更新成功')
    }
})

//菜单列表删除/批量删除
router.post('/delete', async (ctx, next) => {
    var _id = ctx.request.body
    try {
        let res = await Menu.findByIdAndDelete(_id)
        await Menu.deleteMany({ parentId: { $all: _id } })
        ctx.body = utils.success(`删除成功`)
    } catch (error) {
        console.log(error)
    }
})
module.exports = router