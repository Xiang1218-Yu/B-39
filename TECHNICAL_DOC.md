# Qiankun 微前端框架核心技术文档

## 项目概述

本项目基于 **Qiankun 2.10** 微前端框架搭建，使用 **Vue 3.4 + Vite 5 + TypeScript 5** 技术栈，包含 1 个主应用（基座）和 3 个子应用，实现了完整的微前端架构。

---

## 一、子应用注册与生命周期管理

### 1.1 子应用注册配置

主应用在 `main-app/src/micro/apps.ts` 中定义子应用的注册配置：

```typescript
// main-app/src/micro/apps.ts:4-31
export interface MicroApp {
  name: string
  entry: string
  container: string
  activeRule: string
  props?: Record<string, unknown>
}

const apps: MicroApp[] = [
  {
    name: 'sub-app-1',
    entry: 'http://localhost:8001/',
    container: '#micro-container',
    activeRule: '/app1'
  },
  {
    name: 'sub-app-2',
    entry: 'http://localhost:8002/',
    container: '#micro-container',
    activeRule: '/app2'
  },
  {
    name: 'sub-app-3',
    entry: 'http://localhost:8003/',
    container: '#micro-container',
    activeRule: '/app3'
  }
]
```

**配置字段说明：**
- `name`: 子应用唯一标识
- `entry`: 子应用访问入口地址
- `container`: 子应用渲染容器的选择器
- `activeRule`: 子应用激活的路由规则
- `props`: 传递给子应用的初始数据

### 1.2 注册子应用并传递 Props

```typescript
// main-app/src/micro/apps.ts:34-44
// 为每个子应用添加全局状态通信的 props
export const getAppsWithProps = (): RegistrableApp<Record<string, unknown>>[] => {
  const globalState = getGlobalState()

  return apps.map(app => ({
    ...app,
    props: {
      ...app.props,
      ...globalState
    }
  }))
}
```

### 1.3 主应用生命周期钩子

主应用在 `main-app/src/micro/index.ts` 中通过 `registerMicroApps` 注册子应用并配置生命周期钩子：

```typescript
// main-app/src/micro/index.ts:9-33
export const setupMicroApps = () => {
  // 初始化全局状态
  initState()

  // 获取带有 props 的应用配置
  const apps = getAppsWithProps()

  // 注册微应用
  registerMicroApps(apps, {
    beforeLoad: async (app) => {
      console.log('[主应用] beforeLoad:', app.name)
    },
    beforeMount: async (app) => {
      console.log('[主应用] beforeMount:', app.name)
    },
    afterMount: async (app) => {
      console.log('[主应用] afterMount:', app.name)
    },
    beforeUnmount: async (app) => {
      console.log('[主应用] beforeUnmount:', app.name)
    },
    afterUnmount: async (app) => {
      console.log('[主应用] afterUnmount:', app.name)
    }
  })
  // ...
}
```

**生命周期钩子顺序：**
1. `beforeLoad` - 子应用加载前
2. `beforeMount` - 子应用挂载前
3. `afterMount` - 子应用挂载后
4. `beforeUnmount` - 子应用卸载前
5. `afterUnmount` - 子应用卸载后

### 1.4 子应用生命周期钩子

子应用通过 `vite-plugin-qiankun` 导出自身的生命周期钩子：

```typescript
// sub-app-1/src/main.ts:1-53
import {
  renderWithQiankun,
  qiankunWindow,
  QiankunProps
} from 'vite-plugin-qiankun/dist/helper'

let instance: VueApp | null = null

// 渲染函数
const render = (props: QiankunProps = {}) => {
  const { container } = props
  const appElement = container
    ? container.querySelector('#app')
    : document.getElementById('app')

  instance = createApp(App)
  instance.use(router)
  instance.mount(appElement as Element)
}

// 判断是否在 qiankun 环境中运行
if (qiankunWindow.__POWERED_BY_QIANKUN__) {
  // qiankun 环境
  renderWithQiankun({
    bootstrap() {
      console.log('[子应用1] bootstrap')
    },
    mount(props) {
      console.log('[子应用1] mount', props)
      // 初始化全局状态通信
      initGlobalState(props)
      render(props)
    },
    unmount() {
      console.log('[子应用1] unmount')
      if (instance) {
        instance.unmount()
        instance = null
      }
    },
    update(props) {
      console.log('[子应用1] update', props)
    }
  })
} else {
  // 独立运行
  render()
}
```

**子应用生命周期：**
- `bootstrap`: 子应用首次加载时调用，做初始化操作
- `mount`: 子应用挂载时调用，渲染应用实例
- `unmount`: 子应用卸载时调用，清理实例防止内存泄漏
- `update`: 主应用调用 `updateMicroApp` 时触发

---

## 二、沙箱隔离机制

### 2.1 JS 沙箱

Qiankun 自动启用 JS 沙箱，隔离子应用的全局变量、window 对象等。主应用启动时配置：

```typescript
// main-app/src/micro/index.ts:40-46
// 启动 qiankun
start({
  prefetch: false, // 禁用预加载避免样式冲突
  sandbox: {
    experimentalStyleIsolation: true
  }
})
```

**JS 沙箱功能：**
- 隔离 `window` 对象，子应用修改 `window` 不会影响主应用
- 隔离 `document` 相关操作
- 支持 Proxy 模式（现代浏览器）或 Snapshot 模式（IE11）

### 2.2 样式隔离

本项目采用多重样式隔离方案：

#### 方案一：experimentalStyleIsolation

```typescript
// main-app/src/micro/index.ts:43-45
sandbox: {
  experimentalStyleIsolation: true
}
```

开启后，子应用的样式会被自动添加选择器前缀，限制作用域。

#### 方案二：Vue Scoped Styles

子应用的 Vue 组件默认使用 scoped 样式：

```vue
<!-- 子应用组件示例 -->
<style scoped>
.title {
  color: red;
}
</style>
```

#### 方案三：命名空间约定

各应用通过不同的容器 ID 和类名前缀进行隔离：

- 主应用容器：`id="main-app"`
- 子应用容器：`id="micro-container"` 下的 `#app`
- 各子应用使用不同的主题色（红/蓝/绿）

---

## 三、子应用加载流程与错误处理

### 3.1 子应用加载完整流程

```
1. 用户访问路由 /app1/*
   ↓
2. 主应用路由匹配到占位组件
   ↓
3. Qiankun 检测到 activeRule 匹配
   ↓
4. 触发主应用 beforeLoad 钩子
   ↓
5.  fetch 子应用 entry (http://localhost:8001/)
   ↓
6.  解析子应用 HTML、CSS、JS
   ↓
7.  触发子应用 bootstrap 钩子
   ↓
8.  触发主应用 beforeMount 钩子
   ↓
9.  触发子应用 mount 钩子（创建 Vue 实例）
   ↓
10. 触发主应用 afterMount 钩子
   ↓
11. 子应用渲染完成
```

### 3.2 主应用路由占位

主应用为子应用路由定义占位组件，确保路由能正常匹配：

```typescript
// main-app/src/router/index.ts:1-34
import { defineComponent, h } from 'vue'

// 空组件，用于子应用路由占位
const EmptyComponent = defineComponent({
  render() {
    return h('div')
  }
})

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  // 子应用路由占位 - qiankun 会根据 activeRule 自动加载
  {
    path: '/app1/:pathMatch(.*)*',
    name: 'SubApp1',
    component: EmptyComponent
  },
  {
    path: '/app2/:pathMatch(.*)*',
    name: 'SubApp2',
    component: EmptyComponent
  },
  {
    path: '/app3/:pathMatch(.*)*',
    name: 'SubApp3',
    component: EmptyComponent
  }
]
```

### 3.3 子应用路由配置

子应用根据运行环境动态设置路由 base：

```typescript
// sub-app-1/src/router/index.ts:1-26
import { qiankunWindow } from 'vite-plugin-qiankun/dist/helper'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('../views/About.vue')
  }
]

// 根据是否在 qiankun 中运行，设置不同的 base
const base = qiankunWindow.__POWERED_BY_QIANKUN__ ? '/app1/' : '/'

const router = createRouter({
  history: createWebHistory(base),
  routes
})
```

### 3.4 全局错误处理

主应用通过 `addGlobalUncaughtErrorHandler` 捕获子应用的未处理异常：

```typescript
// main-app/src/micro/index.ts:35-38
// 全局错误处理
addGlobalUncaughtErrorHandler((event) => {
  console.error('[主应用] 全局错误:', event)
})
```

### 3.5 子应用 CORS 配置

子应用需要允许跨域访问，主应用才能加载：

```typescript
// sub-app-1/vite.config.ts:19-25
server: {
  port: 8001,
  cors: true,
  headers: {
    'Access-Control-Allow-Origin': '*'
  }
}
```

---

## 四、父子应用通信机制

### 4.1 全局状态管理架构

本项目使用 Qiankun 内置的 `initGlobalState` API 实现跨应用状态共享，架构如下：

```
主应用 initGlobalState
        ↓
actions (setGlobalState, onGlobalStateChange)
        ↓
通过 props 传递给所有子应用
        ↓
各应用独立监听状态变化
```

### 4.2 主应用状态初始化

```typescript
// main-app/src/store/globalState.ts:1-65
import { initGlobalState, MicroAppStateActions } from 'qiankun'
import { reactive, ref } from 'vue'

// 定义全局状态类型
export interface GlobalState {
  user: {
    name: string
    role: string
  } | null
  theme: 'light' | 'dark'
  count: number
}

// 初始状态
const initialState: GlobalState = {
  user: null,
  theme: 'light',
  count: 0
}

// 创建响应式状态（用于主应用内部使用）
export const state = reactive<GlobalState>({ ...initialState })

// qiankun 全局状态 actions
let actions: MicroAppStateActions

// 初始化全局状态
export const initState = () => {
  actions = initGlobalState(initialState)

  // 监听全局状态变化
  actions.onGlobalStateChange((newState, prev) => {
    console.log('[主应用] 全局状态变化:', newState, prev)
    // 同步到响应式状态
    Object.assign(state, newState)
  }, true)

  return actions
}

// 获取全局状态 actions（传递给子应用）
export const getGlobalState = () => ({
  setGlobalState: actions?.setGlobalState,
  onGlobalStateChange: actions?.onGlobalStateChange
})

// 设置用户信息
export const setUser = (user: GlobalState['user']) => {
  actions?.setGlobalState({ user })
}

// 设置主题
export const setTheme = (theme: GlobalState['theme']) => {
  actions?.setGlobalState({ theme })
}

// 设置计数器
export const setCount = (count: number) => {
  actions?.setGlobalState({ count })
}

// 增加计数
export const incrementCount = () => {
  actions?.setGlobalState({ count: state.count + 1 })
}
```

### 4.3 子应用状态同步

```typescript
// sub-app-1/src/store/globalState.ts:1-48
import { reactive } from 'vue'
import type { QiankunProps } from 'vite-plugin-qiankun/dist/helper'

// 全局状态类型（与主应用保持一致）
export interface GlobalState {
  user: {
    name: string
    role: string
  } | null
  theme: 'light' | 'dark'
  count: number
}

// 本地响应式状态
export const state = reactive<GlobalState>({
  user: null,
  theme: 'light',
  count: 0
})

// 保存 qiankun props
let qiankunProps: QiankunProps | null = null

// 初始化全局状态（在 mount 时调用）
export const initGlobalState = (props: QiankunProps) => {
  qiankunProps = props

  // 监听全局状态变化
  props.onGlobalStateChange?.((newState) => {
    console.log('[子应用1] 全局状态变化:', newState)
    Object.assign(state, newState)
  }, true)
}

// 设置全局状态
export const setGlobalState = (newState: Partial<GlobalState>) => {
  if (qiankunProps?.setGlobalState) {
    qiankunProps.setGlobalState(newState)
  } else {
    // 独立运行时直接修改本地状态
    Object.assign(state, newState)
  }
}

export const incrementCount = () => {
  setGlobalState({ count: state.count + 1 })
}
```

### 4.4 通信流程图

```
┌─────────────────┐     setGlobalState      ┌─────────────────┐
│   主应用         │ ──────────────────────> │  Global State   │
│  (main-app)      │ <────────────────────── │    Store        │
└─────────────────┘     状态变更通知         └────────┬────────┘
        ↑                                            │
        │ onGlobalStateChange                        │
        │                                            │ setGlobalState
        ↓                                            ↓
┌─────────────────┐                         ┌─────────────────┐
│   子应用1        │                         │   子应用2        │
│  (sub-app-1)    │ <──────────────────────> │  (sub-app-2)    │
└─────────────────┘     状态同步              └─────────────────┘
```

### 4.5 组件中使用状态示例

```vue
<!-- main-app/src/views/Home.vue -->
<script setup lang="ts">
import { state, setUser, setTheme, incrementCount } from '../store/globalState'
import { computed } from 'vue'

const isDark = computed(() => state.theme === 'dark')

const login = () => {
  setUser({
    name: '张三',
    role: 'admin'
  })
}

const toggleTheme = () => {
  setTheme(state.theme === 'light' ? 'dark' : 'light')
}
</script>

<template>
  <div>
    <p>当前用户: {{ state.user?.name || '游客' }}</p>
    <p>当前主题: {{ state.theme }}</p>
    <p>计数器: {{ state.count }}</p>
    <button @click="login">登录</button>
    <button @click="toggleTheme">切换主题</button>
    <button @click="incrementCount">增加计数</button>
  </div>
</template>
```

---

## 五、样式隔离实现

### 5.1 多层次样式隔离方案

| 层级 | 方案 | 说明 |
|------|------|------|
| 第1层 | Vue Scoped | 组件级别样式隔离 |
| 第2层 | experimentalStyleIsolation | Qiankun 实验性样式隔离 |
| 第3层 | 命名空间约定 | 不同应用使用不同 ID/类名前缀 |
| 第4层 | 主题色区分 | 各子应用使用不同主题色 |

### 5.2 主应用样式根节点

```vue
<!-- main-app/src/App.vue:9-14 -->
<template>
  <div
    id="main-app"
    :class="[
      'min-h-screen flex flex-col transition-colors duration-300',
      isDark ? 'dark bg-gray-900' : 'bg-gradient-to-br from-slate-50 via-white to-emerald-50/30'
    ]"
  >
    <!-- ... -->
    <!-- Micro Container -->
    <div id="micro-container" class="relative z-10 min-h-[400px]"></div>
    <!-- ... -->
  </div>
</template>
```

### 5.3 子应用 Vite 配置

```typescript
// sub-app-1/vite.config.ts:1-26
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import qiankun from 'vite-plugin-qiankun'
import { resolve } from 'path'

export default defineConfig({
  base: '/',
  plugins: [
    vue(),
    qiankun('sub-app-1', {
      useDevMode: true
    })
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    port: 8001,
    cors: true,
    headers: {
      'Access-Control-Allow-Origin': '*'
    }
  }
})
```

### 5.4 样式隔离注意事项

1. **避免使用全局样式**：尽量使用 scoped 样式
2. **避免使用通用选择器**：如 `body { ... }`、`* { ... }`
3. **CSS 变量隔离**：使用命名空间前缀的 CSS 变量
4. **Tailwind 配置**：各应用的 tailwind.config.js 可配置不同的 content 路径

---

## 六、完整启动流程

### 6.1 主应用启动

```typescript
// main-app/src/main.ts:1-17
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { setupMicroApps } from './micro'
import './style.css'

// 创建 Vue 应用
const app = createApp(App)

// 使用路由
app.use(router)

// 挂载应用
app.mount('#app')

// 注册并启动微应用
setupMicroApps()
```

### 6.2 启动时序

```
1. npm run dev
   ↓
2. 主应用 (8000)、子应用1 (8001)、子应用2 (8002)、子应用3 (8003) 同时启动
   ↓
3. 访问 http://localhost:8000
   ↓
4. 主应用渲染 Home 页面
   ↓
5. 点击导航 /app1
   ↓
6. 主应用路由匹配 EmptyComponent
   ↓
7. Qiankun 触发 activeRule，加载 sub-app-1
   ↓
8. 子应用1 执行 bootstrap → mount → 渲染完成
```

---

## 七、关键配置文件对照

### 7.1 端口分配

| 应用 | 端口 | 路由前缀 |
|------|------|----------|
| main-app | 8000 | / |
| sub-app-1 | 8001 | /app1 |
| sub-app-2 | 8002 | /app2 |
| sub-app-3 | 8003 | /app3 |

### 7.2 依赖版本

```json
// 核心依赖
{
  "vue": "^3.4.21",
  "vue-router": "^4.3.0",
  "qiankun": "^2.10.16",
  "vite-plugin-qiankun": "^x.x.x"
}
```

---

## 八、最佳实践总结

1. **生命周期管理**：子应用 `unmount` 中务必清理实例和定时器，防止内存泄漏
2. **路由配置**：子应用根据 `__POWERED_BY_QIANKUN__` 动态设置路由 base
3. **状态通信**：通过 `initGlobalState` 实现状态共享，避免直接操作对方 DOM
4. **样式隔离**：多层防护（Scoped + 命名空间 + experimentalStyleIsolation）
5. **错误处理**：主应用配置 `addGlobalUncaughtErrorHandler` 捕获子应用异常
6. **CORS 配置**：子应用开发服务器务必开启跨域
7. **容器清理**：确保子应用容器在卸载时被正确清理
