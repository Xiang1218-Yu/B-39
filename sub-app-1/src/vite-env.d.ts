/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare module 'vite-plugin-qiankun/dist/helper' {
  export interface QiankunProps {
    container?: HTMLElement
    setGlobalState?: (state: Record<string, unknown>) => void
    onGlobalStateChange?: (
      callback: (state: Record<string, unknown>, prev: Record<string, unknown>) => void,
      fireImmediately?: boolean
    ) => void
    [key: string]: unknown
  }

  export function renderWithQiankun(lifecycles: {
    bootstrap?: () => void | Promise<void>
    mount: (props: QiankunProps) => void | Promise<void>
    unmount: (props?: QiankunProps) => void | Promise<void>
    update?: (props: QiankunProps) => void | Promise<void>
  }): void

  export const qiankunWindow: Window & {
    __POWERED_BY_QIANKUN__?: boolean
    __INJECTED_PUBLIC_PATH_BY_QIANKUN__?: string
  }
}
