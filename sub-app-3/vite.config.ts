import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import qiankun from 'vite-plugin-qiankun'
import { resolve } from 'path'

export default defineConfig({
  base: '/',
  plugins: [
    vue(),
    qiankun('sub-app-3', {
      useDevMode: true
    })
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    port: 8003,
    cors: true,
    headers: {
      'Access-Control-Allow-Origin': '*'
    }
  }
})
