import type { RegistrableApp } from 'qiankun'
import { getGlobalState } from '../store/globalState'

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

export default apps
