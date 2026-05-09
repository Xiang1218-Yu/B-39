import { reactive } from 'vue'
import type { QiankunProps } from 'vite-plugin-qiankun/dist/helper'

// 全局状态类型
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
    console.log('[子应用3] 全局状态变化:', newState)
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

// 增加计数
export const incrementCount = () => {
  setGlobalState({ count: state.count + 1 })
}
