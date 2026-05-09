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
