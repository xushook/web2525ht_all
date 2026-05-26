# 课工场大数据汇聚平台 - Code Wiki

> 一个基于 **Koa2 + Vue3 + MongoDB** 的全栈后台管理系统，实现了用户认证、菜单管理、用户管理、角色权限管理等核心功能。

---

## 目录

1. [项目整体架构](#1-项目整体架构)
2. [技术栈总览](#2-技术栈总览)
3. [项目运行方式](#3-项目运行方式)
4. [后端详解 (server)](#4-后端详解-server)
   - [4.1 启动入口 - bin/www](#41-启动入口---binwww)
   - [4.2 应用核心 - app.js](#42-应用核心---appjs)
   - [4.3 数据库连接 - config/db.js](#43-数据库连接---configdbjs)
   - [4.4 数据模型 - model](#44-数据模型---model)
   - [4.5 工具函数 - utils/utils.js](#45-工具函数---utilsutilsjs)
   - [4.6 路由详解 - routes](#46-路由详解---routes)
5. [前端详解 (web)](#5-前端详解-web)
   - [5.1 入口文件 - main.ts](#51-入口文件---maints)
   - [5.2 路由设计 - router/index.ts](#52-路由设计---routerindexts)
   - [5.3 状态管理 - store/index.ts](#53-状态管理---storeindexts)
   - [5.4 API 层 - api/index.ts](#54-api-层---apiindexts)
   - [5.5 Axios 封装 - utils/axios.ts](#55-axios-封装---utilsaxiosts)
   - [5.6 核心组件 - components](#56-核心组件---components)
   - [5.7 页面组件详解 - views](#57-页面组件详解---views)
6. [已完成功能深入分析](#6-已完成功能深入分析)
   - [6.1 登录认证流程](#61-登录认证流程)
   - [6.2 侧边栏菜单(动态渲染)](#62-侧边栏菜单动态渲染)
   - [6.3 菜单管理(CRUD + 树形结构)](#63-菜单管理crud--树形结构)
   - [6.4 用户管理(CRUD + 分页 + 软删除)](#64-用户管理crud--分页--软删除)
   - [6.5 角色管理(CRUD + 权限分配)](#65-角色管理crud--权限分配)
7. [前后端通信机制](#7-前后端通信机制)
8. [数据流全景图](#8-数据流全景图)

---

## 1. 项目整体架构

```
┌─────────────────────────────────────────────────────────────────┐
│                        浏览器 (Browser)                          │
│  Vue 3 SPA (Port 8080)                                          │
│  ├── Element Plus UI 组件库                                      │
│  ├── Vue Router (Hash 模式)                                      │
│  ├── Pinia 状态管理                                              │
│  └── Axios HTTP 请求                                             │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTP Request
                           │ /api/* (Vite Proxy → localhost:3000)
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Koa2 服务端 (Port 3000)                       │
│  ├── koa-router (路由分发)                                        │
│  ├── koa-bodyparser (请求体解析)                                   │
│  ├── jsonwebtoken (JWT 认证)                                     │
│  └── Mongoose ODM                                                │
└──────────────────────────┬──────────────────────────────────────┘
                           │ Mongoose Driver
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                   MongoDB 数据库 (localhost:27017)                │
│  Database: web2525                                               │
│  Collections: users, menus, roles, counters, echarts             │
└─────────────────────────────────────────────────────────────────┘
```

### 目录结构

```
workspace/
├── server/                          # 后端 Koa2 项目
│   ├── bin/www                      # HTTP 服务器启动入口
│   ├── app.js                       # Koa 应用核心(中间件、路由注册)
│   ├── config/
│   │   ├── index.js                 # 数据库连接配置
│   │   └── db.js                    # Mongoose 连接逻辑
│   ├── model/                       # Mongoose 数据模型
│   │   ├── userSchema.js            # 用户表
│   │   ├── menuSchema.js            # 菜单表
│   │   ├── roleSchema.js            # 角色表
│   │   ├── counterSchema.js         # 自增计数器表
│   │   └── echartsSchema.js         # 图表数据表
│   ├── routes/                      # 路由处理器
│   │   ├── users.js                 # /api/users/*
│   │   ├── menus.js                 # /api/menu/*
│   │   ├── roles.js                 # /api/roles/*
│   │   └── echarts.js              # /api/echarts/*
│   └── utils/
│       └── utils.js                 # 分页、树形转换、响应格式化
│
└── web/                             # 前端 Vue3 项目
    ├── src/
    │   ├── main.ts                  # 应用入口
    │   ├── App.vue                  # 根组件(仅<router-view>)
    │   ├── router/index.ts          # 路由配置
    │   ├── store/index.ts           # Pinia 状态管理
    │   ├── api/index.ts             # API 接口封装
    │   ├── utils/axios.ts           # Axios 实例与拦截器
    │   ├── config/index.ts          # 环境配置(dev/test/pro)
    │   ├── components/
    │   │   ├── TreeMenu.vue         # 递归菜单组件
    │   │   └── TreeTab.vue          # 标签页组件
    │   └── views/
    │       ├── LoginAd.vue          # 登录页
    │       ├── HomeAd.vue           # 主布局(侧边栏+顶栏+内容区)
    │       ├── WelcomeAd.vue        # 首页仪表盘
    │       ├── UserAd.vue           # 用户管理
    │       ├── MenuAd.vue           # 菜单管理
    │       ├── RoleAd.vue           # 角色管理
    │       └── ...                  # 其他未完成页面
    ├── types/                       # TypeScript 类型定义
    │   ├── user.d.ts                # 全局接口定义
    │   └── gobal.d.ts              # 模块声明
    └── vite.config.ts              # Vite 构建配置
```

---

## 2. 技术栈总览

| 层级 | 技术 | 版本 | 用途 |
|------|------|------|------|
| **前端框架** | Vue 3 | ^3.5.34 | 组件化 UI 框架 |
| **构建工具** | Vite | ^8.0.12 | 开发服务器与打包 |
| **语言** | TypeScript | ~6.0.2 | 类型安全 |
| **UI 库** | Element Plus | ^2.14.0 | 企业级 UI 组件 |
| **路由** | Vue Router | ^5.0.6 | SPA 路由管理 |
| **状态管理** | Pinia | ^3.0.4 | 全局状态 |
| **HTTP 客户端** | Axios | ^1.16.0 | HTTP 请求 |
| **CSS 方案** | WindiCSS | ^3.5.6 | 原子化 CSS |
| **图表** | ECharts | ^6.1.0 | 数据可视化 |
| **工具库** | @vueuse/core | ^14.3.0 | Vue 组合式工具函数 |
| **拖拽** | vue-draggable-plus | ^0.6.1 | 标签页拖拽排序 |
| **Cookie** | universal-cookie | ^7.2.2 | Cookie 操作 |
| **后端框架** | Koa 2 | ^2.7.0 | Node.js Web 框架 |
| **数据库** | MongoDB + Mongoose | ^9.5.0 | NoSQL 数据库 |
| **认证** | jsonwebtoken | ^9.0.3 | JWT Token |
| **模板引擎** | Pug | ^2.0.3 | 服务端模板(仅首页) |
| **开发工具** | nodemon | ^1.19.1 | 热重载 |

---

## 3. 项目运行方式

### 前置条件

- **Node.js** (v18+)
- **MongoDB** (本地运行在 `localhost:27017`)

### 启动步骤

```bash
# 1. 启动 MongoDB (如果未启动)
mongod

# 2. 启动后端 (server)
cd server
npm install        # 或 pnpm install
npm run dev        # nodemon 热重载, 监听 localhost:3000

# 3. 启动前端 (web) - 新终端
cd web
npm install        # 或 pnpm install
npm run dev        # Vite 开发服务器, 监听 localhost:8080
```

### 前后端通信方式

在 `vite.config.ts` 中配置了开发代理：

```typescript
server: {
    proxy: {
        '/api': {
            target: 'http://localhost:3000',  // 后端地址
            changeOrigin: true,                // 允许跨域
        }
    }
}
```

这意味着前端所有 `/api/*` 的请求会被 Vite 开发服务器代理转发到后端 `localhost:3000`，**从而绕过浏览器的跨域限制**。

### 环境配置

前端通过 `config/index.ts` 支持三套环境：

| 环境 | 命令 | baseApi |
|------|------|---------|
| dev | `npm run dev` | `/api` (走 Vite 代理) |
| test | — | `/testapi` |
| production | `npm run pro` | `/proapi` |

同时支持 **Mock API**（通过 Apifox 等工具），当 `config.mock = true` 且请求标记 `mock: true` 时使用 mock 地址。

---

## 4. 后端详解 (server)

### 4.1 启动入口 - bin/www

[bin/www](file:///workspace/server/bin/www)

这是整个后端服务的物理起点：

```
启动流程:
1. 引入 app.js (Koa 应用实例)
2. 从环境变量或默认值读取端口 (3000)
3. 调用 http.createServer(app.callback()) 创建 HTTP 服务器
4. 监听端口, 绑定 error/listening 事件
```

**关键点**: Koa 通过 `app.callback()` 返回一个符合 Node.js 标准的 `(req, res)` 回调函数，这是 Koa 与原生 `http` 模块的桥接方式。

### 4.2 应用核心 - app.js

[app.js](file:///workspace/server/app.js)

这是 Koa 应用的核心配置文件，遵循 **洋葱模型** 中间件模式：

```javascript
// 中间件执行顺序 (从上到下):
1. onerror          → 全局错误捕获
2. config/db        → 连接 MongoDB (在中间件注册阶段就执行)
3. bodyparser       → 解析请求体 JSON/Form/Text
4. koa-json         → 美化 JSON 响应
5. koa-logger       → 请求日志
6. koa-static       → 静态文件服务 (public 目录)
7. koa-views        → Pug 模板引擎 (views 目录)
8. 自定义 logger    → 记录请求耗时 (console.log method + url + ms)
9. router           → 路由分发 (/api 前缀)
10. error handler   → 服务器错误处理 (app.on('error'))
```

**路由注册方式**:

```javascript
router.prefix('/api')                                    // 所有路由统一加 /api 前缀
router.use(users.routes(), users.allowedMethods())       // /api/users/*
router.use(menus.routes(), menus.allowedMethods())       // /api/menu/*
router.use(roles.routes(), roles.allowedMethods())       // /api/roles/*
```

`allowedMethods()` 的作用：当请求方法不被支持时（如 GET 请求 POST-only 的接口），自动返回 `405 Method Not Allowed`。

### 4.3 数据库连接 - config/db.js

[config/db.js](file:///workspace/server/config/db.js) + [config/index.js](file:///workspace/server/config/index.js)

```javascript
// config/index.js
URL: 'mongodb://127.0.0.1:27017/web2525'

// config/db.js - 事件监听式连接
mongoose.connect(config.URL);
mongoose.connection.on('error')      // 连接失败
mongoose.connection.on('connected')   // 连接成功
mongoose.connection.on('open')        // 数据库打开
mongoose.connection.on('disconnected') // 断开连接
```

数据库名为 **web2525**，包含 5 个集合（collections）。

### 4.4 数据模型 - model

#### userSchema - 用户表

[userSchema.js](file:///workspace/server/model/userSchema.js)

```javascript
{
    userId: Number,          // 用户编号 (自增)
    userName: String,        // 用户名
    userPwd: String,         // 密码(明文存储，生产环境应用 bcrypt)
    userEmail: String,       // 邮箱
    mobile: Number,          // 手机号
    state: Number,           // 状态: 0=所有, 1=在职, 2=离职, 3=试用期
    role: String,            // 角色 (0=管理员, 1=普通用户)
    job: String,             // 岗位
    sex: String,             // 性别
    roleList: [],            // 角色ID列表 (关联角色表)
    deptId: [],              // 部门ID列表 (关联部门)
    createTime: Date,        // 创建时间
    lastLoginTime: Date      // 最后登录时间
}
```

#### menuSchema - 菜单表（核心设计）

[menuSchema.js](file:///workspace/server/model/menuSchema.js)

```javascript
{
    parentId: [mongoose.Types.ObjectId],  // ⭐ 父级菜单ID数组 (支持树形结构)
    menuType: Number,       // 类型: 1=菜单, 2=按钮
    icon: String,           // Element Plus 图标名
    menuName: String,       // 菜单名称
    path: String,           // 前端路由路径 (如 /user)
    component: String,      // 对应组件路径
    menuCode: String,       // 权限标识 (按钮类型时使用)
    menuState: Number,      // 状态: 1=正常, 2=停用
    createTime: Date,
    updateTime: Date,
    remark: String
}
```

**`parentId` 为什么是数组？**

这是 Mongoose 实现无限层级树形结构的关键设计：

- 一级菜单的 `parentId` 为空数组 `[]`
- 二级菜单的 `parentId` 为 `[父级_id]`
- 三级菜单的 `parentId` 为 `[一级_id, 二级_id]`

这样设计的好处是可以通过 `$all` 操作符快速查询某个节点的所有子节点：

```javascript
// 删除菜单时同时删除所有后代
await Menu.deleteMany({ parentId: { $all: [_id] } })
```

#### roleSchema - 角色表

[roleSchema.js](file:///workspace/server/model/roleSchema.js)

```javascript
{
    roleName: String,       // 角色名称
    remark: String,         // 备注
    permissionList: {
        checkKeys: [],       // ⭐ 全选ID (按钮节点的 _id)
        halfCheckKeys: [],   // ⭐ 半选ID (菜单节点的 _id)
    },
    createTime: Date,
    updateTime: Date
}
```

权限列表采用 Element Plus 的 el-tree 组件的 check/half-check 机制保存，`checkKeys` 存被完全勾选的节点 ID，`halfCheckKeys` 存半选状态的节点 ID。

#### counterSchema - 自增计数器表

[counterSchema.js](file:///workspace/server/model/counterSchema.js)

```javascript
{
    _id: String,              // 计数器名称 (如 'userId')
    squence_value: Number     // 当前序列值
}
```

MongoDB 本身不自带自增主键，通过此表 + Mongoose 的 `$inc` 原子操作实现。每次新增用户时：

```javascript
// 原子操作：查找并自增，返回更新后的文档
let doc = await Counter.findOneAndUpdate(
    { _id: 'userId' },
    { $inc: { squence_value: 1 } },  // 原子自增
    { new: true }                      // 返回更新后的值
)
```

### 4.5 工具函数 - utils/utils.js

[utils.js](file:///workspace/server/utils/utils.js)

#### `pager()` - 分页参数处理

```javascript
pager({ currentPage = 1, pageSize = 10 }) {
    const currentpage = currentPage * 1    // 字符串转数字
    const pagesize = pageSize * 1
    const skipIndex = (currentpage - 1) * pageSize  // 计算跳过条数
    return { page: { currentpage, pagesize }, skipIndex }
}
```

**为什么 `* 1`？** GET 请求的 query 参数默认是字符串类型，`* 1` 是 JavaScript 中一种将字符串转为数字的简洁写法。然后通过 `query.skip(skipIndex).limit(pageSize)` 实现分页。

#### `TreeMenuList()` - 扁转树算法（非递归）

```javascript
TreeMenuList(data) {
    let result = []    // 最终返回的树形数组
    let map = {}       // 以 _id 为 key 的映射表
    
    // 第一遍遍历: 建立映射表
    data.forEach(item => { map[item._id] = item })
    
    // 第二遍遍历: 组装父子关系
    data.forEach(item => {
        let a = item.parentId.slice().pop()  // 取最后一个元素 = 直接父ID
        let parent = map[a]                   // 在映射表中找父节点
        if (parent) {
            (parent.children || (parent.children = [])).push(item) // 挂到父节点下
        } else {
            result.push(item)  // 没有父节点的是根节点
        }
    })
    return result
}
```

**算法核心思路**：

1. **第一遍遍历（建索引）**: 将所有节点按 `_id` 存入 HashMap，实现 O(1) 查找
2. **第二遍遍历（挂载）**: 对每个节点，取 `parentId` 数组的最后一个元素作为直接父 ID，在 HashMap 中找到父节点并挂载到其 `children` 属性下
3. 没有父节点的成为根节点

**为什么是非递归？** 时间复杂度 O(n)，空间复杂度 O(n)，比传统递归方式性能更好。

#### `success()` / `fail()` - 统一响应格式

```javascript
success(data = "", msg = "ok", code = 200)
// 返回: { data, msg, code }

fail(data = "", msg = "fail", code = 10001)
// 返回: { data, msg, code }
```

前端 axios 拦截器根据 `code` 判断请求结果。

### 4.6 路由详解 - routes

#### users.js - 用户相关接口

[users.js](file:///workspace/server/routes/users.js)

| 方法 | 路径 | 功能 | 关键逻辑 |
|------|------|------|---------|
| POST | `/api/users/login` | 用户登录 | 查询用户名密码 → 生成 JWT → 返回用户信息+token |
| GET | `/api/users/list` | 用户列表 | 支持按 userName/userId/state 筛选 + 分页 |
| POST | `/api/users/operate` | 新增/编辑 | `active='add'` 新增(含重复校验+自增ID) / 否则编辑 |
| POST | `/api/users/delete` | 删除/批量删除 | **软删除**: 将 state 设为 2 (离职) |

**登录逻辑详解**:

```javascript
// 1. 查询数据库，排除密码字段
let res = await User.findOne({ userName, userPwd }, { userPwd: 0 })

// 2. 生成 JWT Token (有效期1小时)
let token = jwt.sign({ data: res._doc }, 'xu', { expiresIn: '1h' });

// 3. 将 token 附加到返回数据
data.token = token

// 4. 统一格式返回
ctx.body = utils.success(res)
```

**防止重复用户逻辑**:

```javascript
let res = await User.findOne({ $or: [{ mobile }, { userEmail }] })
// $or 查询: 手机号或邮箱任意一个重复就拦截
```

#### menus.js - 菜单相关接口

[menus.js](file:///workspace/server/routes/menus.js)

| 方法 | 路径 | 功能 | 关键逻辑 |
|------|------|------|---------|
| GET | `/api/menu/list` | 菜单列表 | 支持模糊查询(menuName) + 状态筛选 → 扁转树 |
| POST | `/api/menu/operate` | 创建/新增/编辑 | `active='create'`(校验重复) / `'add'`(创建子级) / 编辑(更新) |
| POST | `/api/menu/delete` | 删除 | 删除本级 + 级联删除所有子级 |

**级联删除逻辑**:

```javascript
await Menu.findByIdAndDelete(_id)                          // 删除目标节点
await Menu.deleteMany({ parentId: { $all: _id } })         // 删除所有后代节点
```

`$all` 操作符意味着 `parentId` 数组中**包含**该 `_id` 的所有文档（即所有后代）。

**模糊查询**:

```javascript
if (menuName) params.menuName = { $regex: menuName }
// MongoDB 的正则查询，默认大小写敏感
```

#### roles.js - 角色相关接口

[roles.js](file:///workspace/server/routes/roles.js)

| 方法 | 路径 | 功能 | 关键逻辑 |
|------|------|------|---------|
| GET | `/api/roles/list` | 角色列表 | 角色名模糊查询 + 分页 |
| POST | `/api/roles/operate` | 创建/编辑 | `active='create'`(校验重复) / 编辑 |
| POST | `/api/roles/delete` | 删除 | 删除指定角色 |
| POST | `/api/roles/permission` | 设置权限 | 更新角色的 permissionList 字段 |

**权限设置逻辑**:

```javascript
// 前端传来全部参数，用解构分离 _id 和其余字段
var { _id, ...params } = ctx.request.body
// 直接用新值替换旧值
let res = await Role.findByIdAndUpdate(_id, params)
```

---

## 5. 前端详解 (web)

### 5.1 入口文件 - main.ts

[main.ts](file:///workspace/web/src/main.ts)

```typescript
// 启动流程:
const pinia = createPinia()           // 创建 Pinia 实例
const app = createApp(App)            // 创建 Vue 应用

// 1. 注册所有 Element Plus 图标（全局组件方式）
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
}

// 2. 安装插件(链式调用)
app.use(pinia)              // 状态管理
   .use(router)             // 路由
   .use(ElementPlus, {      // UI 组件库 (中文)
       locale: zhCn
   })
   .mount('#app')           // 挂载到 DOM
```

**WindiCSS** 通过 `import 'virtual:windi.css'` 引入，其类名在 Vite 编译时按需生成。

### 5.2 路由设计 - router/index.ts

[router/index.ts](file:///workspace/web/src/router/index.ts)

```typescript
// Hash 模式路由 (URL 带 #)，避免服务器配置问题
createWebHashHistory()

// 路由结构:
/                    → 重定向到 /login
├── /login            → LoginAd.vue (登录页，独立路由)
├── /welcome          → WelcomeAd.vue (首页仪表盘)
├── /user             → UserAd.vue (用户管理)
├── /menu             → MenuAd.vue (菜单管理)
├── /role             → RoleAd.vue (角色管理)
├── /dept             → DeptAd.vue (部门管理 - 未完成)
├── /echart           → EchartAd.vue (图表管理 - 未完成)
├── /leave            → LeaveAd.vue (待审批 - 未完成)
└── /approve          → ApproveAd.vue (审批 - 未完成)
```

**路由设计模式**: 采用**嵌套路由**，`HomeAd` 是父路由(布局组件)，其他功能页都是其子路由。`LoginAd` 是独立路由，不使用 HomeAd 布局。

### 5.3 状态管理 - store/index.ts

[store/index.ts](file:///workspace/web/src/store/index.ts)

该项目使用 **Pinia** 管理全局状态，目前只有一个 store：

```typescript
export const loginStore = defineStore('login', {
    state() {
        return {
            // 从 sessionStorage 恢复用户信息（支持刷新后保持登录态）
            userInfo: JSON.parse(window.sessionStorage.getItem('userinfo') || '{}')
        }
    },
    actions: {
        setUserInfo(payload) {
            this.userInfo = payload
            // 持久化到 sessionStorage（关闭浏览器后清除）
            window.sessionStorage.setItem('userinfo', JSON.stringify(payload))
        },
        clearUserInfo() {
            window.sessionStorage.removeItem('userinfo')
        }
    }
})
```

**为什么用 sessionStorage 而不是 localStorage？**
- sessionStorage: 关闭标签页/浏览器后自动清除，安全性更高，更适合存储敏感的用户认证信息
- localStorage: 持久存储，除非手动清除否则一直保留

### 5.4 API 层 - api/index.ts

[api/index.ts](file:///workspace/web/src/api/index.ts)

将所有后端接口集中封装，统一管理：

```
登录认证:     POST /users/login       →  getLoginList()
图表数据:     GET  /echarts/list      →  getEchartsList()
菜单列表:     GET  /menu/list         →  getMenuList()
菜单操作:     POST /menu/operate      →  getMenuOperateList()
菜单删除:     POST /menu/delete       →  getMenuDeleteList()
用户列表:     GET  /users/list        →  getUserList()
用户操作:     POST /users/operate     →  getUserOperateList()
用户删除:     POST /users/delete      →  getUserDeleteList()
角色列表:     GET  /roles/list        →  getRoleList()
角色操作:     POST /roles/operate     →  getRoleOperateList()
角色删除:     POST /roles/delete      →  getRoleDeleteList()
权限设置:     POST /roles/permission  →  setPermissionList()
```

所有接口都通过 `request()` 函数发送，该函数定义在 axios.ts 中。

### 5.5 Axios 封装 - utils/axios.ts

[axios.ts](file:///workspace/web/src/utils/axios.ts)

这是前后端通信的核心封装，分为三层：

#### 第一层：创建 axios 实例

```typescript
const service = axios.create({
    baseURL: config.baseApi,   // 基础路径 /api
    timeout: 6 * 1000          // 6秒超时
})
```

#### 第二层：拦截器

**请求拦截器** - 自动携带 Token：

```typescript
service.interceptors.request.use((config) => {
    // 从 sessionStorage 读取 token
    let data = window.sessionStorage.getItem('userinfo') || '{}'
    let { token = '' } = JSON.parse(data)
    // 附加到请求头
    if (!header.Authorization) header.Authorization = 'Bearer ' + token
    return config
})
```

**响应拦截器** - 统一处理返回数据：

```typescript
service.interceptors.response.use((res) => {
    const { data, msg, code } = res.data
    
    if (code == 200) {
        return data           // 成功 → 返回 data 部分
    } else if (code == 501) {
        // Token 失效 → 跳转登录页
        router.push('./login')
    } else if (code == 401) {
        // 业务错误 → 尝试刷新 Token（TODO: 未完成）
    } else {
        ElMessage.error(msg)  // 其他错误 → 弹出错误提示
    }
})
```

**关键设计**: 响应拦截器将 `res.data.data` 剥离出来返回，这样页面组件调用 API 后拿到的直接就是业务数据，不需要再解构。

#### 第三层：request() 封装函数

```typescript
function request(options) {
    // 1. GET 请求的参数自动转为 params
    if (options.method.toLowerCase() == 'get') {
        options.params = options.data
    }
    // 2. Mock 模式切换
    let isMock = options.mock && config.mock
    if (config.ENV == 'pro') {
        service.defaults.baseURL = config.baseApi
    } else {
        service.defaults.baseURL = isMock ? config.mockApi : config.baseApi
    }
    return service(options)
}
```

### 5.6 核心组件 - components

#### TreeMenu.vue - 递归菜单组件

[TreeMenu.vue](file:///workspace/web/src/components/TreeMenu.vue)

**这是侧边栏能动态渲染菜单的核心组件**，利用了 Vue 的**组件自引用**特性实现递归：

```vue
<template>
    <template v-for="(item, index) in userMenu" :key="index">
        <!-- 情况1: 有子菜单且子菜单类型为菜单 → 渲染 el-sub-menu -->
        <el-sub-menu :index="item.path"
            v-if="item.children && item.children.length > 0 && item.children[0].menuType == 1">
            <template #title>
                <el-icon><component :is="item.icon"></component></el-icon>
                <span>{{ item.menuName }}</span>
            </template>
            <!-- ⭐ 递归: TreeMenu 在自己的模板中调用自己 -->
            <TreeMenu :userMenu="item.children"></TreeMenu>
        </el-sub-menu>

        <!-- 情况2: 没有子菜单或有子菜单但类型是按钮 → 渲染 el-menu-item -->
        <el-menu-item :index="item.path" v-else>
            <el-icon><component :is="item.icon"></component></el-icon>
            <span>{{ item.menuName }}</span>
        </el-menu-item>
    </template>
</template>
```

**递归终止条件**: 当 `item.children` 为空或 `item.children[0].menuType == 2`（按钮类型）时，走 `v-else` 分支输出 `el-menu-item`，不再递归。

**图标动态渲染**: `<component :is="item.icon">` 是 Vue 的动态组件语法，根据数据库中存的图标名（如 `User`, `Lock`）动态渲染对应的 Element Plus 图标组件。

#### TreeTab.vue - 标签页组件

[TreeTab.vue](file:///workspace/web/src/components/TreeTab.vue)

实现类似 VS Code 的多标签页管理：

**核心功能**:

1. **动态添加标签**: 监听路由变化 `onBeforeRouteUpdate`，自动将新页面加入标签列表
2. **去重机制**: 使用 `findIndex` 判断标签是否已存在，存在则仅切换激活状态
3. **持久化**: 通过 Cookie (`@vueuse/integrations/useCookies`) 保存标签状态，刷新页面后恢复
4. **智能关闭**: 关闭当前标签时自动激活相邻标签（优先下一个，否则上一个）
5. **拖拽排序**: 使用 `vue-draggable-plus` 实现标签拖拽重排

```typescript
// 核心: 点击左侧菜单时触发路有更新
onBeforeRouteUpdate((to, from) => {
    addTab({
        title: to.meta.title,   // 从路由 meta 中取页面标题
        path: to.path,          // 路由路径作为唯一标识
    })
})
```

### 5.7 页面组件详解 - views

#### LoginAd.vue - 登录页

[LoginAd.vue](file:///workspace/web/src/views/LoginAd.vue)

**功能**: 用户登录表单 + 登录验证 + 页面跳转 + 动画效果

```typescript
// 核心登录逻辑:
const submitForm = async (formEl) => {
    await formEl.validate((valid) => {
        if (valid) {
            Api.getLoginList(ruleForm).then((res) => {
                router.push('/welcome')  // 登录成功 → 跳转首页
            })
        }
    })
}
```

**注意**: 当前登录后没有将 token/userInfo 存入 store，store 的 `setUserInfo` 未被调用（可以认为是未完善的地方）。

#### HomeAd.vue - 主布局

[HomeAd.vue](file:///workspace/web/src/views/HomeAd.vue)

这是整个后台的**布局骨架**，包含三部分：

```
┌──────────────┬──────────────────────────────────┐
│              │  Header (顶栏)                     │
│   Aside      │  ┌─┬─┬─┬─┬─┬─┬─┬─┬─┬─┬─┬─┬─┐   │
│   (侧边栏)   │  │  Fold  │ 刷新 │ 全屏 │ 暗黑模式  │   │
│              │  └─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┘   │
│   ┌────────┐│                                    │
│   │ Logo   ││  Tabs (标签栏)                       │
│   ├────────┤│  ┌──────┬──────┬──────┐           │
│   │ Menu1  ││  │ 首页 │ 用户  │ 菜单  │           │
│   │  ├Sub1 ││  └──────┴──────┴──────┘           │
│   │  └Sub2 ││                                    │
│   │ Menu2  ││  Main (内容区)                       │
│   │ Menu3  ││  <router-view>                      │
│   └────────┘│                                    │
└──────────────┴──────────────────────────────────┘
```

**关键数据流**:

```typescript
// 1. 组件挂载时获取菜单数据
const getmenulist = () => {
    Api.getMenuList().then((res) => {
        userMenu.value = res    // 赋给响应式变量
    })
}
getmenulist()

// 2. 传递给递归组件
<TreeMenu :userMenu="userMenu"></TreeMenu>
```

**顶栏功能列表**:

| 功能 | 实现 | 库 |
|------|------|-----|
| 折叠侧边栏 | `isCollapse` 控制 `el-aside` 宽度 | — |
| 刷新页面 | `setTimeout(() => window.location.reload(), 800)` | — |
| 全屏切换 | `useFullscreen()` | @vueuse/core |
| 暗黑模式 | `useDark()` + `useToggle()` | @vueuse/core |
| 主题色切换 | CSS 变量 `--el-color-primary` | Element Plus |

## 6. 已完成功能深入分析

### 6.1 登录认证流程

```
用户输入账号密码
        │
        ▼
前端验证 (Element Plus Form Validation)
        │
        ▼
POST /api/users/login  { userName, userPwd }
        │
        ▼
后端 User.findOne({ userName, userPwd })
        │
        ├── 找到用户 → jwt.sign({ data }, 'xu', { expiresIn: '1h' })
        │              → 返回 { data: { ..., token }, msg: 'ok', code: 200 }
        │
        └── 未找到 → 不返回数据 (此处有bug: 未处理登录失败的情况)
        
前端响应拦截器: code == 200 → 返回 data
        │
        ▼
LoginAd: router.push('/welcome')
```

**当前缺陷**：
1. 密码明文存储（应该使用 bcrypt 加密）
2. JWT secret 硬编码为 `'xu'`（应该从环境变量读取）
3. 登录失败没有返回错误信息
4. 登录成功后 token 没有存到 sessionStorage，后续请求无法携带 token
5. 没有使用 Pinia store 的 `setUserInfo`

### 6.2 侧边栏菜单(动态渲染)

这是项目最核心的功能之一，实现了**数据库驱动的前端菜单**：

```
┌──────────────────────────────────────────────────────────┐
│                    完整数据流                              │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  HomeAd.vue (布局组件)                                    │
│  └── onMounted → getmenulist()                           │
│       └── Api.getMenuList()  →  GET /api/menu/list       │
│            └── 后端 Menus Route:                          │
│                 └── Menu.find(params)                    │
│                      └── MongoDB 返回扁平的文档数组        │
│                           └── .lean() 转为普通 JS 对象     │
│                                └── utils.TreeMenuList()  │
│                                     └── 扁转树(非递归)    │
│                                          └── 返回树形数组 │
│                                               │          │
│                          ◄────────────────────┘          │
│                  前端接收树形数据                          │
│                    userMenu.value = res                   │
│                         │                                │
│              ┌──────────┴──────────┐                     │
│              ▼                     ▼                     │
│  <TreeMenu> 组件              el-menu (Element Plus)     │
│  递归渲染菜单项                router 属性自动绑定路由     │
│              │                     │                     │
│              └──────────┬──────────┘                     │
│                         ▼                                │
│              动态渲染的侧边栏菜单                          │
└──────────────────────────────────────────────────────────┘
```

**MenuType 的含义**：
- `menuType = 1` (菜单): 有 path、component、icon，可以导航跳转
- `menuType = 2` (按钮): 有 menuCode（权限标识），用于权限控制，不渲染为菜单项

### 6.3 菜单管理(CRUD + 树形结构)

[MenuAd.vue](file:///workspace/web/src/views/MenuAd.vue)

**核心设计**: 用 el-table 的 `tree-props` 属性直接渲染树形表格：

```vue
<el-table :data="tableData" row-key="_id"
    :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
```

这意味着后端返回的已经是带 `children` 属性的树形数据，前端不需要做任何转换。

**三种操作模式**:

| 操作 | `active` 值 | 特点 |
|------|------------|------|
| **创建** | `'create'` | parentId 为空 → 默认成为根节点 |
| **新增** | `'add'` | 自动填充 parentId 为点击行的 _id → 成为子节点 |
| **编辑** | `'edit'` | 编辑现有菜单信息 |

**父级菜单选择**: 使用 `el-cascader` 级联选择器，配置 `checkStrictly: true` 允许选择任意层级。

**条件显示**: 根据 `menuType` 动态显示/隐藏表单项：
```vue
<el-form-item v-if="DialogRuleForm.menuType == 1">  <!-- 菜单类型才显示 -->
<el-form-item v-if="DialogRuleForm.menuType == 2">  <!-- 按钮类型才显示 -->
```

### 6.4 用户管理(CRUD + 分页 + 软删除)

[UserAd.vue](file:///workspace/web/src/views/UserAd.vue)

**分页实现**（前后端协作）:

```
前端 el-pagination 组件                         后端 utils.pager()
┌─────────────────────────────┐          ┌──────────────────────────┐
│ currentPage: 1              │  ──GET──→│ pagination *1 转数字      │
│ pageSize: 10                │          │ skipIndex = (1-1)*10 = 0 │
│                             │  ←──返回─│ skip(0).limit(10)        │
│ 渲染 tableData.list         │          │ countDocuments() = total │
│ 渲染 pager.total            │          └──────────────────────────┘
└─────────────────────────────┘
```

**软删除机制**: 不真正删除数据，而是将 `state` 改为 `2`（离职状态）：

```javascript
// 后端
await User.updateMany({ userId: { $in: userIds } }, { state: 2 })
// $in 操作符: 匹配 userId 在给定数组中的文档
```

**批量删除**: 通过 el-table 的 `@selection-change` 事件收集选中行的 userId，组装成数组一次性发送：

```typescript
const handleSelectionChange = (val) => {
    arr.value = multipleSelection.value.map(v => v.userId)
}
// 发送: { userIds: [1, 2, 3, ...] }
```

### 6.5 角色管理(CRUD + 权限分配)

[RoleAd.vue](file:///workspace/web/src/views/RoleAd.vue)

**权限分配流程**:

```
1. 点击"设置权限"按钮
        │
        ▼
2. 打开权限对话框，el-tree 展示完整菜单树
   └── roleData = 从 GET /api/menu/list 获取
        │
        ▼
3. 回显已有权限
   └── treeRef.value.setCheckedKeys(existingCheckKeys)
        │
        ▼
4. 用户勾选/半选节点
        │
        ▼
5. 点击确定 → permissionroleOperateForm()
   ├── getCheckedNodes() → 分离为 checkKeys(按钮) + parentKeys(菜单)
   ├── getHalfCheckedKeys() → halfkeys(半选的菜单)
   └── 合并: halfCheckKeys = halfkeys.concat(parentKeys)
        │
        ▼
6. POST /api/roles/permission
   └── Role.findByIdAndUpdate(_id, { permissionList })
```

**权限列的显示** - 字典映射：

```typescript
// 问题: role.permissionList 存的是 ObjectId，需要显示为菜单名称
// 解决方案: 构建 ID → 名称的映射字典
const getActionMap = (list) => {
    const deep = (data) => {
        while (data.length) {
            let item = data.pop()
            if (item.parentId != '') {  // 只取二级及以下
                actionMap.value[item._id] = item.menuName
            }
            if (item.children) deep(item.children)
        }
    }
    deep(JSON.parse(JSON.stringify(list)))  // 深拷贝避免修改原数据
}
```

---

## 7. 前后端通信机制

### 完整请求生命周期

```
┌─────────────────────────────────────────────────────────────────────┐
│                         一次 API 请求的完整流程                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  1. 页面组件调用 API                                                  │
│     Api.getUserList({ userName: 'admin', currentPage: 1 })          │
│                    │                                                │
│                    ▼                                                │
│  2. api/index.ts → request() 函数                                    │
│     ├── 判断 GET/POST: GET → options.params = options.data          │
│     └── 判断 Mock: isMock → 设置 baseURL                             │
│                    │                                                │
│                    ▼                                                │
│  3. axios 实例 service                                               │
│     ├── baseURL: '/api' (dev 环境)                                   │
│     └── timeout: 6000ms                                             │
│                    │                                                │
│                    ▼                                                │
│  4. 请求拦截器 (Request Interceptor)                                  │
│     ├── 从 sessionStorage 读取 token                                 │
│     └── 设置 header.Authorization = 'Bearer ' + token               │
│                    │                                                │
│                    ▼                                                │
│  5. HTTP 请求发出                                                    │
│     GET /api/users/list?userName=admin&currentPage=1&pageSize=10    │
│                    │                                                │
│                    ▼  (Vite Proxy: 8080 → 3000)                      │
│  6. Koa 洋葱模型中间件                                                │
│     bodyparser → json → logger → static → 自定义logger               │
│                    │                                                │
│                    ▼                                                │
│  7. Router 路由匹配                                                  │
│     /api/users + GET + /list → users.js 中的 router.get('/list')    │
│                    │                                                │
│                    ▼                                                │
│  8. 路由处理器执行                                                    │
│     ├── utils.pager() → 计算 skipIndex                               │
│     ├── User.find(params) → 构建查询条件                             │
│     ├── .skip(skipIndex).limit(pageSize) → 分页                     │
│     └── User.countDocuments(params) → 总条数                        │
│                    │                                                │
│                    ▼                                                │
│  9. 返回数据                                                         │
│     ctx.body = utils.success({ list, total })                       │
│     → { data: { list: [...], total: N }, msg: 'ok', code: 200 }    │
│                    │                                                │
│                    ▼                                                │
│  10. 响应拦截器 (Response Interceptor)                               │
│      ├── code == 200 → return res.data.data → { list, total }      │
│      ├── code == 501 → Token过期 → 跳转登录                          │
│      └── code == 401 → 错误提示                                      │
│                    │                                                │
│                    ▼                                                │
│  11. 页面处理数据                                                     │
│      let { list, total } = res                                      │
│      tableData.value = list                                         │
│      pager.total = total                                            │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### Vite 代理机制

```typescript
// vite.config.ts
server: {
    proxy: {
        '/api': {
            target: 'http://localhost:3000',  // 代理目标
            changeOrigin: true,                // 修改请求头 origin
        }
    }
}
```

**原理**: 开发环境下，Vite Dev Server 拦截所有 `/api` 开头的请求，以 Node.js 服务端身份转发给后端。由于是服务端到服务端的通信，**不受浏览器同源策略限制**。

---

## 8. 数据流全景图

```
                        ┌──────────────────────┐
                        │     sessionStorage     │
                        │  ├── userinfo          │  ← 登录时存入 (token + 用户信息)
                        │  └── (持久化登录态)     │
                        └──────────┬───────────┘
                                   │
    ┌──────────────────────────────┼──────────────────────────────┐
    │                              │                              │
    ▼                              ▼                              ▼
┌──────────┐              ┌──────────────┐             ┌─────────────────┐
│  Pinia   │              │ Axios        │             │ Vue Router      │
│  Store   │              │ Interceptor  │             │ (Hash Mode)     │
│          │              │ 读取 token    │             │                 │
│ userInfo │              │ 注入 header  │             │ routes: [       │
│ (暂未    │              │              │             │   / → /login    │
│  使用)   │              │ Bearer xxx   │             │   /welcome      │
└──────────┘              └──────┬───────┘             │   /user         │
                                 │                     │   /menu         │
                                 │  HTTP Request        │   /role ...     │
                                 ▼                     └────────┬────────┘
                          ┌──────────────┐                      │
                          │  Vite Proxy  │   /api/*              │ 路由切换
                          │  8080→3000   │  ───────→            │ 触发组件
                          └──────┬───────┘                      │ 加载/卸载
                                 │                              │
                                 ▼                              │
                       ┌───────────────────┐                    │
                       │  Koa2 Server      │                    │
                       │  Port: 3000       │                    │
                       │                   │                    │
                       │  Middleware Stack │                    │
                       │  ┌─────────────┐  │                    │
                       │  │ bodyparser  │  │                    │
                       │  │ json        │  │                    │
                       │  │ logger      │  │                    │
                       │  │ static      │  │                    │
                       │  │ views       │  │                    │
                       │  └─────────────┘  │                    │
                       │                   │                    │
                       │  Router (/api)    │                    │
                       │  ┌─────────────┐  │                    │
                       │  │ /users      │  │                    │
                       │  │ /menu       │  │                    │
                       │  │ /roles      │  │                    │
                       │  │ /echarts    │  │                    │
                       │  └─────────────┘  │                    │
                       └────────┬──────────┘                    │
                                │                               │
                                │ Mongoose ODM                  │
                                ▼                               │
                       ┌───────────────────┐                    │
                       │    MongoDB        │                    │
                       │    localhost:27017│                    │
                       │                   │                    │
                       │  DB: web2525      │                    │
                       │  ├── users        │                    │
                       │  ├── menus        │                    │
                       │  ├── roles        │                    │
                       │  ├── counters     │                    │
                       │  └── echarts      │                    │
                       └───────────────────┘                    │
                                 ◄──────────────────────────────┘
                                 返回数据显示在页面组件中
```

---

## 附录

### 已实现功能清单

| 功能 | 状态 | 说明 |
|------|------|------|
| 前后端通信 | ✅ 完成 | Vite Proxy + Axios |
| 登录页 | ✅ 完成 | 表单验证 + JWT 认证 |
| 侧边栏菜单 | ✅ 完成 | 数据库驱动 + 递归渲染 |
| 菜单管理 | ✅ 完成 | 树形 CRUD + 级联删除 |
| 用户管理 | ✅ 完成 | CRUD + 分页 + 软删除 + 批量删除 |
| 角色管理 | ⚠️ 基本完成 | CRUD + 权限设置(权限回显可能有 bug) |
| 部门管理 | ❌ 未开始 | 路由已配，但只有 Mock 接口 |
| 图表管理 | ❌ 未开始 | 欢迎页有 ECharts demo |
| 审批管理 | ❌ 未开始 | — |
| 暗黑模式 | ✅ 完成 | @vueuse useDark |
| 主题色切换 | ✅ 完成 | CSS 变量覆盖 |
| 标签页 | ✅ 完成 | 动态添加 + Cookie 持久化 + 拖拽 |
| Token 续期 | ❌ 未完成 | axios 拦截器中有骨架代码 |

### 关键技术决策

| 决策 | 选择 | 原因 |
|------|------|------|
| 路由模式 | Hash | 不需要服务器配置，兼容性好 |
| 状态持久化 | sessionStorage | 关闭浏览器自动清除，安全 |
| 树形转换 | 非递归 HashMap | O(n) 性能，代码清晰 |
| 软删除 | state 字段标记 | 数据可恢复，符合企业习惯 |
| 自增 ID | Counter 集合 | MongoDB 不支持自增主键 |
| 菜单层级 | parentId 数组 | 支持任意深度 + 方便级联查询 |
| 图标方案 | Element Plus Icons | 与 UI 库一致，全局注册方便使用 |

### 项目中值得注意的模式

1. **MVVM 分层**: View(views/) → ViewModel(组合式 API) → Model(api/ + axios) → Server → DB
2. **统一响应格式**: `{ data, msg, code }`，前端拦截器统一处理
3. **组件自引用递归**: TreeMenu 通过在自己的 template 中使用 `<TreeMenu>` 实现无限递归
4. **字典映射模式**: RoleAd 中将 `_id → menuName` 映射，用于将 ObjectId 转换为可读名称
5. **active 参数区分操作**: 同一个 `/operate` 接口通过 `active` 参数区分 create/add/edit
6. **软删除设计**: 不物理删除数据，通过 state 字段标记状态（在职/离职/试用期）