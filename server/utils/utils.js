let CODE = {
    SUCCESS: 200,
    PARAM_ERROR: 10001, //参数错误
    USER_ACCOUNT_ERROR: 20001, //账号或密码错误
    USER_LOGIN_ERROR: 30001, //用户未登录
    BUSINESS_ERROR: 401, //业务请求失败
    AUTH_ERROR: 50001 //认证失败或TOKEN过期
}

module.exports = {
    pager({ currentPage = 1, pageSize = 10 }) {
        // console.log('转换前', currentPage, typeof pageSize)
        const currentpage = currentPage * 1     //将其变为number类型
        const pagesize = pageSize * 1       //同上
        // console.log('转换后', currentpage, typeof pagesize)
        const skipIndex = (currentpage - 1) * pageSize
        return {
            page: { currentpage, pagesize }, skipIndex
        }
    },
    TreeMenuList(data){  //非递归
        let result = []  //返回的数据
        let map = {}  //映射的数据
        data.forEach(item => {
            map[item._id] = item
            // console.log('map=>', map)
        });
        data.forEach(item => { 
            let a = item.parentId.slice().pop()  //得到各元素的父元素Id
            // console.log('a=>', a)  
            let parent = map[a]  //将其放进parent内形成数组
            if (parent) {
                (parent.children || (parent.children = [])).push(item)
                console.log('parent=>',parent)
            } else {
                result.push(item)
            }
        });
        return result
    },
    success(data = "", msg = "ok", code = CODE.SUCCESS) {
        return {
            data, msg, code
        }
    },
    fail(data = "", msg = "fail", code = CODE.PARAM_ERROR) {
        return {
            data, msg, code
        }
    }
}