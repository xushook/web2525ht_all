//1.创建src同级目录types，
// 2.types下创建.d.ts文件，
// 3.然后再tsconfig.app.json的include里导入 供全局使用
//存放定义的接口、类型、泛型等
interface interA {
    [props: string]: string | number
}
interface interConfig {
    [key: string]: interDev
}

interface interDev {
    baseApi: string,
    mockApi?: string
}

interface interLoginRuleForm {
    userName: string
    userPwd: string
}

interface userRuleForm {
    [props: string]: string | number
}

interface interTable {
    [props: string]: string | number
}
interface DialogRuleForm {  //UserAd中对话框的接口
    [props: string]: string | number
}
interface DialogMenuRuleForm {  //MenuAd中对话框的接口
    [props: string]: string | number | null[]
}

interface roleRootObject {
    children: Child[];
    component: string;
    createTime: string;
    icon: string;
    menuCode: string;
    menuName: string;
    menuState: number;
    menuType: number;
    parentId: string[];
    path: string;
    updateTime: string;
    __v: number;
    _id: string;
}

interface Child {
    component: string;
    createTime: string;
    icon: string;
    menuCode: string;
    menuName: string;
    menuState: number;
    menuType: number;
    parentId: string[];
    path: string;
    updateTime: string;
    __v: number;
    _id: string;
}