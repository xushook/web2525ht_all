import request from "../utils/axios";
export default {

    getLoginList: (params?: any) => request({  //登录
        url: '/users/login',
        method: 'POST',
        data: params,
        mock: false
    }),

    getEchartsList: (params?: any) => request({  //welcome echarts 图表
        url: '/echarts/list',
        method: 'GET',
        data: params,
        mock: false
    }),

    getMenuList: (params?: any) => request({  //左侧aside菜单
        url: '/menu/list',
        method: 'GET',
        data: params,
        mock: false
    }),

    getMenuOperateList: (params?: any) => request({  //菜单的创建&新增&编辑
        url: '/menu/operate',
        method: 'POST',
        data: params,
        mock: false
    }),

    getMenuDeleteList: (params?: any) => request({  //菜单的删除
        url: '/menu/delete',
        method: 'POST',
        data: params,
        mock: false
    }),

    getUserList: (params?: any) => request({  //用户列表
        url: '/users/list',
        method: 'GET',
        data: params,
        mock: false
    }),

    getUserOperateList: (params?: any) => request({  //用户的新增&编辑
        url: '/users/operate',
        method: 'POST',
        data: params,
        mock: false
    }),

    getUserDeleteList: (params?: any) => request({  //用户的删除 和 批量删除
        url: '/users/delete',
        method: 'POST',
        data: params,
        mock: false
    }),

    getRoleList: (params?: any) => request({  //角色列表
        url: '/roles/list',
        method: 'GET',
        data: params,
        mock: false
    }),

    getRoleOperateList: (params?: any) => request({  //角色的创建&编辑
        url: '/roles/operate',
        method: 'POST',
        data: params,
        mock: false
    }),

    getRoleDeleteList: (params?: any) => request({  //角色的删除
        url: '/roles/delete',
        method: 'POST',
        data: params,
        mock: false
    }),

    setPermissionList: (params?: any) => request({     //设置权限
        url: '/roles/permission',
        method: 'POST',
        data: params,
        mock: false
    }),

    getDeptList: (params?: any) => request({  //部门列表
        url: '/dept/list',
        method: 'GET',
        data: params,
        mock: true
    }),

}