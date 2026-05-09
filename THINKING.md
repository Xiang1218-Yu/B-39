# 项目实现思考轨迹

## 1. 需求分析

用户需求：使用 Vue3 + Vite + Qiankun + TypeScript 创建微前端项目的 Demo。

通过交互确认：
- 子应用数量：3 个
- 需要应用间通信功能

## 2. 技术选型思考

### 2.1 为什么选择 Qiankun？

Qiankun 是目前最成熟的微前端解决方案之一：
- 基于 single-spa 封装，API 简洁
- 完善的沙箱隔离机制（JS 沙箱 + 样式隔离）
- 支持预加载，提升用户体验
- 社区活跃，文档完善

### 2.2 Vite + Qiankun 的挑战

Vite 开发模式使用 ESM 原生模块，而 Qiankun 默认期望 UMD 格式。解决方案：

1. **vite-plugin-qiankun** - 社区维护的插件，专门解决 Vite 接入问题
2. 插件会自动处理：
   - 开发模式下的模块转换
   - 生命周期钩子导出
   - publicPath 动态注入

### 2.3 通信方案选择

Qiankun 提供多种通信方式：

| 方案 | 优点 | 缺点 | 适用场景 |
|------|------|------|----------|
| initGlobalState | 官方支持，简单易用 | 只能传递可序列化数据 | 简单状态共享 |
| Props 传递 | 灵活，可传递函数 | 单向传递 | 主应用向子应用传参 |
| CustomEvent | 完全解耦 | 需要自己管理 | 事件驱动场景 |
| 共享状态库 | 功能强大 | 增加复杂度 | 复杂业务场景 |

**本项目选择**：`initGlobalState` + Props 传递
- 覆盖大多数 Demo 场景
- 代码简洁，易于理解

## 3. 架构设计

### 3.1 目录结构设计

```
项目根目录/
├── package.json          # npm workspaces 管理多包
├── main-app/             # 主应用（基座）
├── sub-app-1/            # 子应用1
├── sub-app-2/            # 子应用2
└── sub-app-3/            # 子应用3
```

**设计考量**：
- 使用 npm workspaces 而非 monorepo 工具（如 pnpm/lerna），保持简单
- 每个应用独立的 package.json，可单独构建部署
- 使用 concurrently 同时启动多个开发服务器

### 3.2 端口分配

| 应用 | 端口 | 理由 |
|------|------|------|
| main-app | 8000 | 主应用使用整数端口，便于记忆 |
| sub-app-1 | 8001 | 子应用端口递增 |
| sub-app-2 | 8002 | 保持规律性 |
| sub-app-3 | 8003 | 避免端口冲突 |

### 3.3 路由规则设计

```
/           → 主应用首页
/app1/*     → 子应用1
/app2/*     → 子应用2
/app3/*     → 子应用3
```

使用 `activeRule` 匹配 URL 前缀，简单直观。

## 4. 关键实现决策

### 4.1 主应用实现

**微应用注册时机**：
```typescript
// main.ts
app.mount('#app')
setupMicroApps()  // Vue 挂载后再注册微应用
```

理由：确保 DOM 容器 `#micro-container` 已存在。

**全局状态初始化**：
```typescript
// store/globalState.ts
const actions = initGlobalState(initialState)
actions.onGlobalStateChange((state) => {
  Object.assign(reactiveState, state)  // 同步到 Vue 响应式状态
}, true)
```

理由：Qiankun 状态不是 Vue 响应式的，需要手动同步。

### 4.2 子应用实现

**运行环境检测**：
```typescript
if (qiankunWindow.__POWERED_BY_QIANKUN__) {
  renderWithQiankun({ ... })
} else {
  render()  // 独立运行
}
```

理由：支持子应用独立开发调试。

**路由基础路径**：
```typescript
const base = qiankunWindow.__POWERED_BY_QIANKUN__ ? '/app1/' : '/'
```

理由：在 qiankun 环境下，子应用路由需要加上 activeRule 前缀。

### 4.3 样式隔离策略

```typescript
start({
  sandbox: {
    experimentalStyleIsolation: true
  }
})
```

选择实验性样式隔离而非 Shadow DOM：
- Shadow DOM 可能导致某些 UI 库（如 Ant Design）样式失效
- 实验性隔离通过添加选择器前缀实现，兼容性更好

### 4.4 视觉区分

每个子应用使用不同的主题色：
- sub-app-1: 红色 (#e74c3c)
- sub-app-2: 蓝色 (#3498db)
- sub-app-3: 绿色 (#27ae60)

理由：便于 Demo 演示时直观区分不同子应用。

## 5. 遇到的问题与解决

### 5.1 TypeScript 类型声明

**问题**：`vite-plugin-qiankun` 没有完整的类型声明。

**解决**：在 `vite-env.d.ts` 中手动声明：
```typescript
declare module 'vite-plugin-qiankun/dist/helper' {
  export interface QiankunProps { ... }
  export function renderWithQiankun(...): void
  export const qiankunWindow: Window & { __POWERED_BY_QIANKUN__?: boolean }
}
```

### 5.2 响应式状态同步

**问题**：Qiankun 的 globalState 不是 Vue 响应式的。

**解决**：创建本地 reactive 状态，在 `onGlobalStateChange` 回调中同步：
```typescript
const state = reactive({ ... })
actions.onGlobalStateChange((newState) => {
  Object.assign(state, newState)
}, true)
```

### 5.3 子应用卸载清理

**问题**：子应用切换时可能残留状态。

**解决**：在 `unmount` 生命周期中清理：
```typescript
unmount() {
  instance?.unmount()
  instance = null
}
```

## 6. 可扩展方向

### 6.1 生产环境部署

当前 Demo 使用硬编码的 localhost 地址，生产环境需要：
- 使用环境变量配置子应用 entry
- 配置 Nginx 反向代理
- 处理 publicPath

### 6.2 共享依赖优化

可以通过 externals 将 Vue、Vue Router 等公共依赖提取到主应用，减少重复加载。

### 6.3 权限控制

可以在主应用中实现统一的权限控制，通过 props 传递权限信息给子应用。

### 6.4 错误边界

可以添加子应用加载失败的降级处理，提升用户体验。

## 7. 总结

本项目实现了一个功能完整的 Qiankun 微前端 Demo：

1. **主应用**：负责注册、调度子应用，管理全局状态
2. **子应用**：独立开发，通过生命周期钩子接入主应用
3. **通信机制**：基于 initGlobalState 实现状态共享
4. **开发体验**：支持并行启动，子应用可独立运行

整体架构清晰，代码结构规范，适合作为微前端项目的起点模板。
