# Vue3 + Vite + Qiankun + TypeScript 微前端 Demo

基于 Qiankun 微前端框架搭建的 Vue3 项目示例，包含 1 个主应用和 3 个子应用，支持应用间通信。

## 技术栈

- **Vue 3.4** - 渐进式 JavaScript 框架
- **Vite 5** - 下一代前端构建工具
- **TypeScript 5** - JavaScript 的超集
- **Qiankun 2.10** - 微前端框架
- **vite-plugin-qiankun** - Vite 接入 Qiankun 的插件
- **Vue Router 4** - Vue.js 官方路由

## 项目结构

```
├── package.json                 # Workspace 根配置
├── main-app/                    # 主应用 (基座)
│   ├── src/
│   │   ├── main.ts              # 入口文件
│   │   ├── App.vue              # 根组件
│   │   ├── router/index.ts      # 路由配置
│   │   ├── micro/
│   │   │   ├── apps.ts          # 子应用配置
│   │   │   └── index.ts         # Qiankun 注册与启动
│   │   ├── store/
│   │   │   └── globalState.ts   # 全局状态管理
│   │   └── views/
│   │       └── Home.vue         # 首页
│   ├── vite.config.ts
│   └── package.json
│
├── sub-app-1/                   # 子应用1 (红色主题)
│   ├── src/
│   │   ├── main.ts              # 入口 + 生命周期钩子
│   │   ├── App.vue
│   │   ├── router/index.ts
│   │   ├── store/globalState.ts # 状态同步
│   │   └── views/
│   │       ├── Home.vue
│   │       └── About.vue
│   ├── vite.config.ts
│   └── package.json
│
├── sub-app-2/                   # 子应用2 (蓝色主题)
│   └── (结构同 sub-app-1)
│
└── sub-app-3/                   # 子应用3 (绿色主题)
    └── (结构同 sub-app-1)
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
# 同时启动所有应用
npm run dev

# 或单独启动
npm run dev:main   # 主应用 (端口 8000)
npm run dev:sub1   # 子应用1 (端口 8001)
npm run dev:sub2   # 子应用2 (端口 8002)
npm run dev:sub3   # 子应用3 (端口 8003)
```

### 访问应用

| 应用 | 地址 | 路由规则 |
|------|------|----------|
| 主应用 | http://localhost:8000 | / |
| 子应用1 | http://localhost:8000/app1 | /app1/* |
| 子应用2 | http://localhost:8000/app2 | /app2/* |
| 子应用3 | http://localhost:8000/app3 | /app3/* |

子应用也可独立访问：
- http://localhost:8001 (子应用1)
- http://localhost:8002 (子应用2)
- http://localhost:8003 (子应用3)

### 构建生产版本

```bash
npm run build
```

## 核心功能

### 1. 微应用注册

主应用通过 `registerMicroApps` 注册子应用：

```typescript
// main-app/src/micro/apps.ts
const apps = [
  {
    name: 'sub-app-1',
    entry: 'http://localhost:8001/',
    container: '#micro-container',
    activeRule: '/app1'
  },
  // ...
]
```

### 2. 子应用生命周期

子应用通过 `vite-plugin-qiankun` 导出生命周期钩子：

```typescript
// sub-app-x/src/main.ts
renderWithQiankun({
  bootstrap() { /* 初始化 */ },
  mount(props) { /* 挂载应用 */ },
  unmount() { /* 卸载清理 */ }
})
```

### 3. 应用间通信

使用 `initGlobalState` 实现全局状态共享：

```typescript
// 主应用 - 初始化全局状态
const actions = initGlobalState({
  user: null,
  theme: 'light',
  count: 0
})

// 子应用 - 监听状态变化
props.onGlobalStateChange((state) => {
  console.log('状态变化:', state)
})

// 任意应用 - 修改状态
props.setGlobalState({ count: 1 })
```

### 4. 主题切换

支持 light/dark 主题，状态在所有应用间同步：

```typescript
// 切换主题
setGlobalState({ theme: state.theme === 'light' ? 'dark' : 'light' })
```

## 配置说明

### 主应用 Vite 配置

```typescript
// main-app/vite.config.ts
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 8000,
    cors: true
  }
})
```

### 子应用 Vite 配置

```typescript
// sub-app-x/vite.config.ts
export default defineConfig({
  plugins: [
    vue(),
    qiankun('sub-app-1', {
      useDevMode: true  // 开发模式
    })
  ],
  server: {
    port: 8001,
    cors: true,
    headers: {
      'Access-Control-Allow-Origin': '*'
    }
  }
})
```

## 常见问题

### 1. 子应用加载失败

确保子应用的 CORS 配置正确，在 `vite.config.ts` 中添加：

```typescript
server: {
  cors: true,
  headers: {
    'Access-Control-Allow-Origin': '*'
  }
}
```

### 2. 样式污染

Qiankun 默认开启沙箱隔离，如仍有样式问题，可启用实验性样式隔离：

```typescript
start({
  sandbox: {
    experimentalStyleIsolation: true
  }
})
```

### 3. 路由跳转问题

子应用在 qiankun 环境下需要设置正确的 base：

```typescript
const base = qiankunWindow.__POWERED_BY_QIANKUN__ ? '/app1/' : '/'
const router = createRouter({
  history: createWebHistory(base),
  routes
})
```

## 扩展阅读

- [Qiankun 官方文档](https://qiankun.umijs.org/zh)
- [vite-plugin-qiankun](https://github.com/nicaiqing/vite-plugin-qiankun)
- [Vue 3 文档](https://cn.vuejs.org/)
- [Vite 文档](https://cn.vitejs.dev/)

## License

MIT
