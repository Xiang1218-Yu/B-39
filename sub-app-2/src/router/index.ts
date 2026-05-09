import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { qiankunWindow } from 'vite-plugin-qiankun/dist/helper'
import Home from '../views/Home.vue'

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
const base = qiankunWindow.__POWERED_BY_QIANKUN__ ? '/app2/' : '/'

const router = createRouter({
  history: createWebHistory(base),
  routes
})

export default router
