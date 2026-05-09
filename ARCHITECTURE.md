# Qiankun 微前端框架架构文档

本项目基于 **Vue 3 + Vite + TypeScript + Qiankun** 构建微前端架构，包含 1 个主应用（main-app）和 3 个子应用（sub-app-1 / sub-app-2 / sub-app-3），分别运行在端口 8000、8001、8002、8003。

---

## 一、主应用注册子应用及生命周期钩子管理

### 1.1 子应用注册配置

子应用的注册信息定义在 `main-app/src/micro/apps.ts` 中，每个子应用通过 `name`、`entry`、`container`、`activeRule` 四个核心字段进行描述：

```ts
// main-app/src/micro/apps.ts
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

| 字段 | 说明 |
|------|------|
| `name` | 子应用唯一标识，用于生命周期钩子中区分应用 |
| `entry` | 子应用的资源入口地址（独立开发服务器地址） |
| `container` | 子应用挂载的 DOM 容器选择器 |
| `activeRule` | URL 匹配规则，当路由匹配时自动激活子应用 |
| `props` | 传递给子应用的数据（如全局状态通信方法） |

通过 `getAppsWithProps()` 方法将全局状态通信的 props 注入到每个子应用配置中：

```ts
// main-app/src/micro/apps.ts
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

### 1.2 生命周期钩子

主应用在 `main-app/src/micro/index.ts` 中通过 `registerMicroApps` 的第二个参数注册生命周期钩子，对子应用的加载、挂载、卸载过程进行拦截：

```ts
// main-app/src/micro/index.ts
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
```

生命周期执行顺序：

```
路由匹配 activeRule → beforeLoad → 加载子应用资源 → beforeMount → 挂载子应用 → afterMount
路由离开 activeRule → beforeUnmount → 卸载子应用 → afterUnmount
```

### 1.3 主应用启动入口

主应用在 `main-app/src/main.ts` 中完成 Vue 实例创建和路由挂载后，调用 `setupMicroApps()` 启动微前端：

```ts
// main-app/src/main.ts
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { setupMicroApps } from './micro'
import './style.css'

const app = createApp(App)
app.use(router)
app.mount('#app')

setupMicroApps()
```

### 1.4 路由占位与容器

主应用路由配置中为每个子应用预留了通配路由，同时 `App.vue` 中提供了 `#micro-container` 挂载容器：

```ts
// main-app/src/router/index.ts
const EmptyComponent = defineComponent({
  render() {
    return h('div')
  }
})

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'Home', component: Home },
  { path: '/app1/:pathMatch(.*)*', name: 'SubApp1', component: EmptyComponent },
  { path: '/app2/:pathMatch(.*)*', name: 'SubApp2', component: EmptyComponent },
  { path: '/app3/:pathMatch(.*)*', name: 'SubApp3', component: EmptyComponent }
]
```

```html
<!-- main-app/src/App.vue -->
<div id="micro-container" class="relative z-10 min-h-[400px]"></div>
```

---

## 二、沙箱隔离机制

### 2.1 Qiankun 沙箱配置

主应用在调用 `start()` 时启用了实验性样式隔离沙箱：

```ts
// main-app/src/micro/index.ts
start({
  prefetch: false,
  sandbox: {
    experimentalStyleIsolation: true
  }
})
```

| 配置项 | 值 | 说明 |
|--------|-----|------|
| `prefetch` | `false` | 禁用预加载，避免子应用样式提前加载产生冲突 |
| `sandbox.experimentalStyleIsolation` | `true` | 开启实验性样式隔离（Shadow DOM 方案的替代方案） |

### 2.2 JS 沙箱

Qiankun 默认为每个子应用创建 **JS 沙箱**（JS Sandbox），核心机制如下：

- **Proxy 沙箱**：在子应用运行时，对 `window` 对象进行代理，子应用对全局变量的读写都在代理层完成，不会污染真正的 `window`
- **快照沙箱**：在不支持 Proxy 的环境下降级为快照沙箱，在子应用激活/卸载时对 `window` 做快照对比和恢复
- 子应用中通过 `qiankunWindow.__POWERED_BY_QIANKUN__` 判断运行环境：

```ts
// sub-app-1/src/main.ts
if (qiankunWindow.__POWERED_BY_QIANKUN__) {
  // qiankun 沙箱环境中运行
  renderWithQiankun({ ... })
} else {
  // 独立运行，直接访问 window
  render()
}
```

### 2.3 样式沙箱

`experimentalStyleIsolation: true` 开启后，Qiankun 会为子应用的样式规则添加特殊的选择器前缀约束，使其仅作用于子应用容器内部，具体原理：

- Qiankun 运行时会给子应用容器添加类似 `div[data-qiankun="sub-app-1"]` 的属性
- 子应用中的 CSS 规则会被自动改写，如 `.btn { color: red }` → `div[data-qankun="sub-app-1"] .btn { color: red }`

---

## 三、子应用加载流程与错误处理

### 3.1 子应用加载流程

整体加载流程：

```
用户访问 /app1
  → 主应用路由匹配 /app1/:pathMatch(.*)
  → Qiankun 检测 activeRule 匹配
  → 触发 beforeLoad 钩子
  → 请求 http://localhost:8001/ 的 HTML 入口
  → 解析 HTML，提取 JS/CSS 资源
  → 在 JS 沙箱中执行子应用 JS
  → 触发 beforeMount 钩子
  → 调用子应用暴露的 mount 生命周期
  → 子应用 Vue 实例挂载到 #micro-container 内的 #app
  → 触发 afterMount 钩子
```

### 3.2 子应用生命周期导出

子应用通过 `renderWithQiankun` 导出四个生命周期钩子，这是 Qiankun 加载子应用后的调用入口：

```ts
// sub-app-1/src/main.ts
if (qiankunWindow.__POWERED_BY_QIANKUN__) {
  renderWithQiankun({
    bootstrap() {
      console.log('[子应用1] bootstrap')
    },
    mount(props) {
      console.log('[子应用1] mount', props)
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
}
```

| 钩子 | 触发时机 | 作用 |
|------|---------|------|
| `bootstrap` | 子应用首次加载时调用一次 | 初始化工作（仅执行一次） |
| `mount` | 子应用每次挂载时调用 | 创建 Vue 实例、初始化全局状态、挂载 DOM |
| `unmount` | 子应用卸载时调用 | 销毁 Vue 实例、清理资源 |
| `update` | 子应用 props 变更时调用 | 响应主应用传入数据的变化 |

### 3.3 子应用渲染函数

子应用的 `render` 函数根据是否处于 qiankun 环境决定挂载目标：

```ts
// sub-app-1/src/main.ts
const render = (props: QiankunProps = {}) => {
  const { container } = props
  const appElement = container
    ? container.querySelector('#app')
    : document.getElementById('app')

  instance = createApp(App)
  instance.use(router)
  instance.mount(appElement as Element)
}
```

- **qiankun 环境**：`container` 为 `#micro-container` 对应的 DOM 元素，子应用挂载到该容器内的 `#app` 节点
- **独立运行**：直接挂载到 `document.getElementById('app')`

### 3.4 全局错误处理

主应用通过 `addGlobalUncaughtErrorHandler` 注册全局错误处理器，捕获子应用加载失败、资源请求异常等错误：

```ts
// main-app/src/micro/index.ts
addGlobalUncaughtErrorHandler((event) => {
  console.error('[主应用] 全局错误:', event)
})
```

常见的错误场景包括：
- 子应用服务未启动（entry 地址不可达）
- 子应用未正确导出生命周期函数
- 子应用资源跨域被阻止
- 子应用 JS 执行异常

### 3.5 子应用 Vite 插件配置

子应用使用 `vite-plugin-qiankun` 插件，将 Vite 构建的 ESM 产物转换为 qiankun 可识别的格式，同时配置 CORS 允许主应用跨域加载资源：

```ts
// sub-app-1/vite.config.ts
export default defineConfig({
  plugins: [
    vue(),
    qiankun('sub-app-1', {
      useDevMode: true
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

---

## 四、父子应用通信机制

本项目采用 Qiankun 官方推荐的 **initGlobalState** 通信方案，实现主子应用之间的状态共享与双向同步。

### 4.1 主应用端：状态初始化与分发

主应用在 `main-app/src/store/globalState.ts` 中初始化全局状态：

```ts
// main-app/src/store/globalState.ts
export interface GlobalState {
  user: { name: string; role: string } | null
  theme: 'light' | 'dark'
  count: number
}

const initialState: GlobalState = {
  user: null,
  theme: 'light',
  count: 0
}

export const state = reactive<GlobalState>({ ...initialState })

let actions: MicroAppStateActions

export const initState = () => {
  actions = initGlobalState(initialState)

  actions.onGlobalStateChange((newState, prev) => {
    console.log('[主应用] 全局状态变化:', newState, prev)
    Object.assign(state, newState)
  }, true)

  return actions
}
```

关键机制说明：
- `initGlobalState(initialState)` 创建全局状态实例，返回 `actions` 对象
- `actions.onGlobalStateChange` 监听全局状态变化（任何应用触发的变更都会被监听）
- 第二个参数 `true` 表示立即触发一次回调，获取初始状态
- `reactive` 创建 Vue 响应式对象，使主应用组件能自动响应状态变化

### 4.2 主应用端：传递通信方法给子应用

`getGlobalState()` 提取 `setGlobalState` 和 `onGlobalStateChange` 方法，通过 props 传递给子应用：

```ts
// main-app/src/store/globalState.ts
export const getGlobalState = () => ({
  setGlobalState: actions?.setGlobalState,
  onGlobalStateChange: actions?.onGlobalStateChange
})
```

这些方法在 `apps.ts` 的 `getAppsWithProps()` 中被注入到每个子应用的 `props` 中（参见 1.1 节）。

### 4.3 主应用端：修改全局状态

主应用提供语义化的状态修改方法：

```ts
// main-app/src/store/globalState.ts
export const setUser = (user: GlobalState['user']) => {
  actions?.setGlobalState({ user })
}

export const setTheme = (theme: GlobalState['theme']) => {
  actions?.setGlobalState({ theme })
}

export const incrementCount = () => {
  actions?.setGlobalState({ count: state.count + 1 })
}
```

在 `Home.vue` 中被组件调用：

```ts
// main-app/src/views/Home.vue
const login = () => {
  setUser({ name: '张三', role: 'admin' })
}

const toggleTheme = () => {
  setTheme(state.theme === 'light' ? 'dark' : 'light')
}
```

### 4.4 子应用端：接收与使用全局状态

子应用在 `mount` 阶段接收主应用传递的 `props`，初始化全局状态通信：

```ts
// sub-app-1/src/main.ts
mount(props) {
  initGlobalState(props)
  render(props)
}
```

子应用的 `globalState.ts` 保存 `props` 引用，监听全局状态变化并同步到本地响应式对象：

```ts
// sub-app-1/src/store/globalState.ts
let qiankunProps: QiankunProps | null = null

export const initGlobalState = (props: QiankunProps) => {
  qiankunProps = props

  props.onGlobalStateChange?.((newState) => {
    console.log('[子应用1] 全局状态变化:', newState)
    Object.assign(state, newState)
  }, true)
}

export const setGlobalState = (newState: Partial<GlobalState>) => {
  if (qiankunProps?.setGlobalState) {
    qiankunProps.setGlobalState(newState)
  } else {
    Object.assign(state, newState)
  }
}

export const incrementCount = () => {
  setGlobalState({ count: state.count + 1 })
}
```

关键设计点：
- **双向通信**：子应用通过 `onGlobalStateChange` 监听主应用/其他子应用的状态变更，通过 `setGlobalState` 主动修改全局状态
- **独立运行兼容**：当 `qiankunProps` 不存在时（独立运行），直接修改本地 `reactive` 状态
- **响应式桥接**：`Object.assign(state, newState)` 将 qiankun 的状态变更同步到 Vue 的 `reactive` 对象，使得组件内 `computed` 和模板自动更新

### 4.5 通信流程图

```
主应用                        Qiankun 全局状态                     子应用
─────                        ──────────────                     ─────
setUser() ──→ actions.setGlobalState() ──→ onGlobalStateChange()
                                                    │
                                                    ↓
                                          Object.assign(state, newState)
                                                    │
                                                    ↓
                                             Vue 响应式更新视图

子应用 incrementCount() ──→ props.setGlobalState() ──→ 主应用 onGlobalStateChange()
                                                          │
                                                          ↓
                                                  Object.assign(state, newState)
                                                          │
                                                          ↓
                                                   Vue 响应式更新视图
```

---

## 五、样式隔离机制

本项目从多个层面实现样式隔离，确保主应用与子应用、子应用与子应用之间的样式互不干扰。

### 5.1 Qiankun 实验性样式隔离

如 2.3 节所述，主应用启动时开启了 `experimentalStyleIsolation`：

```ts
// main-app/src/micro/index.ts
start({
  prefetch: false,
  sandbox: {
    experimentalStyleIsolation: true
  }
})
```

该机制会在运行时为子应用的 CSS 选择器添加属性约束，使样式仅作用于对应子应用的 DOM 子树。

### 5.2 命名空间前缀（CSS Class 前缀隔离）

每个子应用的根元素都使用独特的 CSS 类名作为命名空间：

```html
<!-- sub-app-1/src/App.vue -->
<div class="sub-app-1 m-4 sm:m-6 rounded-2xl ...">

<!-- sub-app-2/src/App.vue -->
<div class="sub-app-2 m-4 sm:m-6 rounded-2xl ...">

<!-- sub-app-3/src/App.vue -->
<div class="sub-app-3 m-4 sm:m-6 rounded-2xl ...">
```

`sub-app-1`、`sub-app-2`、`sub-app-3` 这三个类名各自唯一，可以作为 CSS 选择器前缀来约束样式作用域。

### 5.3 Vue Scoped Styles

子应用的视图组件中使用 `<style scoped>` 将样式限定在当前组件内：

```html
<!-- sub-app-1/src/views/Home.vue -->
<style scoped>
.router-link-active {
  @apply !bg-gradient-to-r !from-rose-500 !to-pink-500 !text-white !border-transparent;
}
</style>
```

Vue 编译时会在该组件的 DOM 元素上添加 `data-v-xxxxx` 属性，并将 CSS 选择器改写为 `[data-v-xxxxx]` 形式，从编译层面实现样式隔离。

### 5.4 主应用样式隔离

主应用的激活导航样式同样使用 scoped 限制作用域：

```html
<!-- main-app/src/App.vue -->
<style>
.router-link-active {
  @apply !bg-emerald-500/10;
}

.router-link-active span:first-child {
  @apply !text-emerald-600 dark:!text-emerald-400 font-semibold;
}
</style>
```

### 5.5 独立样式体系

主应用和子应用各自维护独立的 Tailwind CSS 样式文件，通过 `@layer` 组织样式层级：

主应用 `style.css`：

```css
/* main-app/src/style.css */
@layer components {
  .btn-primary {
    @apply bg-gradient-to-r from-emerald-500 to-teal-500 text-white ...;
  }
  .btn-danger {
    @apply bg-gradient-to-r from-rose-500 to-pink-500 text-white ...;
  }
  .card { ... }
  .glass { ... }
  .input { ... }
}
```

子应用 `style.css`：

```css
/* sub-app-1/src/style.css */
@layer components {
  .btn-app {
    @apply bg-gradient-to-r from-rose-500 to-red-500 text-white ...;
  }
  .btn-outline {
    @apply bg-transparent border-2 border-rose-500 text-rose-500 ...;
  }
  .card { ... }
  .glass { ... }
}
```

注意主应用使用 `btn-primary`/`btn-danger`，子应用使用 `btn-app`/`btn-outline`，命名上做了区分以避免冲突。

### 5.6 子应用路由 base 隔离

子应用路由根据运行环境动态设置 `base` 路径，避免子应用之间路由冲突：

```ts
// sub-app-1/src/router/index.ts
const base = qiankunWindow.__POWERED_BY_QIANKUN__ ? '/app1/' : '/'

const router = createRouter({
  history: createWebHistory(base),
  routes
})
```

```ts
// sub-app-2/src/router/index.ts
const base = qiankunWindow.__POWERED_BY_QIANKUN__ ? '/app2/' : '/'
```

```ts
// sub-app-3/src/router/index.ts
const base = qiankunWindow.__POWERED_BY_QIANKUN__ ? '/app3/' : '/'
```

### 5.7 样式隔离总结

| 隔离层面 | 实现方式 | 作用范围 |
|---------|---------|---------|
| 运行时样式隔离 | `experimentalStyleIsolation: true` | 子应用 CSS 选择器自动加前缀 |
| 命名空间前缀 | 根元素 class 为 `sub-app-N` | DOM 层面的作用域划分 |
| 组件级隔离 | Vue `<style scoped>` | 组件内部样式不外泄 |
| 命名差异化 | 主/子应用使用不同组件类名 | 避免 Tailwind 组件类冲突 |
| 路由 base 隔离 | 各子应用独立 base 路径 | 避免路由和资源路径冲突 |

---

## 六、项目架构总览

```
B-39_2/
├── main-app/                   # 主应用 (port: 8000)
│   ├── src/
│   │   ├── micro/
│   │   │   ├── apps.ts         # 子应用注册配置 & props 注入
│   │   │   └── index.ts        # qiankun 启动 & 生命周期钩子 & 错误处理
│   │   ├── store/
│   │   │   └── globalState.ts  # 主应用全局状态管理 (initGlobalState)
│   │   ├── router/
│   │   │   └── index.ts        # 路由配置 & 子应用路由占位
│   │   ├── views/
│   │   │   └── Home.vue        # 主页 (状态操作面板)
│   │   ├── App.vue             # 根组件 (导航 & micro-container)
│   │   └── main.ts             # 入口 (Vue 创建 + setupMicroApps)
│   └── vite.config.ts          # 主应用 Vite 配置
├── sub-app-1/                  # 子应用1 (port: 8001, activeRule: /app1)
│   ├── src/
│   │   ├── store/
│   │   │   └── globalState.ts  # 子应用全局状态 (接收 props & 双向通信)
│   │   ├── router/
│   │   │   └── index.ts        # 子应用路由 (动态 base)
│   │   ├── main.ts             # 子应用入口 (renderWithQiankun 生命周期导出)
│   │   └── App.vue             # 子应用根组件 (命名空间 sub-app-1)
│   └── vite.config.ts          # vite-plugin-qiankun + CORS
├── sub-app-2/                  # 子应用2 (port: 8002, activeRule: /app2)
└── sub-app-3/                  # 子应用3 (port: 8003, activeRule: /app3)
```
