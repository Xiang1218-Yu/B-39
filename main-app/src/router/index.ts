import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { defineComponent, h } from 'vue'
import Home from '../views/Home.vue'

// 空组件，用于子应用路由占位
const EmptyComponent = defineComponent({
  render() {
    return h('div')
  }
})

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  // 子应用路由占位 - qiankun 会根据 activeRule 自动加载
  {
    path: '/app1/:pathMatch(.*)*',
    name: 'SubApp1',
    component: EmptyComponent
  },
  {
    path: '/app2/:pathMatch(.*)*',
    name: 'SubApp2',
    component: EmptyComponent
  },
  {
    path: '/app3/:pathMatch(.*)*',
    name: 'SubApp3',
    component: EmptyComponent
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
