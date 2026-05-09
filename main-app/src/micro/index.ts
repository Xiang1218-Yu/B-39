import {
  registerMicroApps,
  start,
  addGlobalUncaughtErrorHandler
} from 'qiankun'
import { getAppsWithProps } from './apps'
import { initState } from '../store/globalState'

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

  // 全局错误处理
  addGlobalUncaughtErrorHandler((event) => {
    console.error('[主应用] 全局错误:', event)
  })

  // 启动 qiankun
  start({
    prefetch: false, // 禁用预加载避免样式冲突
    sandbox: {
      experimentalStyleIsolation: true
    }
  })
}

export default setupMicroApps
