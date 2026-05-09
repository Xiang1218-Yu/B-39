import { createApp, App as VueApp } from 'vue'
import {
  renderWithQiankun,
  qiankunWindow,
  QiankunProps
} from 'vite-plugin-qiankun/dist/helper'
import App from './App.vue'
import router from './router'
import { initGlobalState } from './store/globalState'
import './style.css'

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
