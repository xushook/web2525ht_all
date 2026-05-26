import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
const routes: RouteRecordRaw[] = [{
    name: 'HomeAd',
    path: '/',
    redirect: '/login',
    component: () => import('@/views/HomeAd.vue'),
    children: [{
        name: 'WelcomeAd',
        path: '/welcome',
        meta: {title: '首页'},
        component: () => import('@/views/WelcomeAd.vue'),
    },
    {
        name: 'UserAd',
        path: '/user',
        meta: {title: '用户管理'},
        component: () => import('@/views/UserAd.vue'),
    },
    {
        name: 'MenuAd',
        path: '/menu',
        meta: {title: '菜单管理'},
        component: () => import('@/views/MenuAd.vue'),
    },
    {
        name: 'RoleAd',
        path: '/role',
        meta: {title: '角色管理'},
        component: () => import('@/views/RoleAd.vue'),
    },
    {
        name: 'DeptAd',
        path: '/dept',
        meta: {title: '部门管理'},
        component: () => import('@/views/DeptAd.vue'),
    },
    {
        name: 'EchartAd',
        path: '/echart',
        meta: {title: '图表管理'},
        component: () => import('@/views/EchartAd.vue'),
    },
    {
        name: 'LeaveAd',
        path: '/leave',
        meta: {title: '待审批管理'},
        component: () => import('@/views/LeaveAd.vue'),
    },
    {
        name: 'ApproveAd',
        path: '/approve',
        meta: {title: '审批管理'},
        component: () => import('@/views/ApproveAd.vue'),
    }
    ]
}, {
    name: 'LoginAd',
    path: '/login',
    component: () => import('@/views/LoginAd.vue')
}
]

const router = createRouter({
    routes,
    history: createWebHashHistory()
})
export default router