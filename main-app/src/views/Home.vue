<script setup lang="ts">
import { state, setUser, setTheme, incrementCount } from '../store/globalState'
import { computed } from 'vue'

const isDark = computed(() => state.theme === 'dark')

const login = () => {
  setUser({
    name: '张三',
    role: 'admin'
  })
}

const logout = () => {
  setUser(null)
}

const toggleTheme = () => {
  setTheme(state.theme === 'light' ? 'dark' : 'light')
}
</script>

<template>
  <div class="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
    <!-- Hero Section -->
    <div class="text-center mb-12">
      <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
        :class="isDark ? 'bg-emerald-500/10' : 'bg-emerald-100'">
        <span class="relative flex h-2 w-2">
          <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <span :class="['text-sm font-medium', isDark ? 'text-emerald-400' : 'text-emerald-700']">
          微前端架构演示
        </span>
      </div>
      <h1 class="text-4xl sm:text-5xl font-bold mb-4"
        :class="isDark ? 'text-white' : 'text-gray-900'">
        欢迎使用
        <span class="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 bg-clip-text text-transparent">
          Qiankun
        </span>
      </h1>
      <p class="text-lg max-w-2xl mx-auto"
        :class="isDark ? 'text-gray-400' : 'text-gray-600'">
        基于 Vue 3 + Vite + TypeScript 构建的微前端示例应用，支持跨应用状态共享与主题同步
      </p>
    </div>

    <!-- State Panel -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
      <!-- User Card -->
      <div :class="[
        'relative overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02]',
        isDark
          ? 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
          : 'bg-white border border-gray-200/50 shadow-xl shadow-gray-200/50'
      ]">
        <div class="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-violet-500/20 to-purple-500/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
        <div class="relative">
          <div class="flex items-center gap-3 mb-4">
            <div :class="[
              'w-12 h-12 rounded-xl flex items-center justify-center',
              isDark ? 'bg-violet-500/20' : 'bg-violet-100'
            ]">
              <svg class="w-6 h-6 text-violet-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <h3 :class="['font-semibold', isDark ? 'text-white' : 'text-gray-900']">用户状态</h3>
              <p :class="['text-sm', isDark ? 'text-gray-400' : 'text-gray-500']">全局用户信息</p>
            </div>
          </div>
          <div :class="[
            'p-4 rounded-xl mb-4',
            isDark ? 'bg-gray-800/50' : 'bg-gray-50'
          ]">
            <div class="flex items-center gap-3">
              <div v-if="state.user" class="w-10 h-10 rounded-full bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center">
                <span class="text-white font-medium">{{ state.user.name?.charAt(0) }}</span>
              </div>
              <div v-else class="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <p :class="['font-medium', isDark ? 'text-white' : 'text-gray-900']">
                  {{ state.user ? state.user.name : '游客' }}
                </p>
                <p :class="['text-sm', isDark ? 'text-gray-400' : 'text-gray-500']">
                  {{ state.user ? state.user.role : '未登录' }}
                </p>
              </div>
            </div>
          </div>
          <button
            v-if="!state.user"
            @click="login"
            class="w-full py-2.5 px-4 rounded-xl font-medium transition-all duration-200 bg-gradient-to-r from-violet-500 to-purple-500 text-white hover:from-violet-600 hover:to-purple-600 hover:shadow-lg hover:shadow-violet-500/25 active:scale-95"
          >
            登录
          </button>
          <button
            v-else
            @click="logout"
            :class="[
              'w-full py-2.5 px-4 rounded-xl font-medium transition-all duration-200 active:scale-95',
              isDark
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            退出登录
          </button>
        </div>
      </div>

      <!-- Theme Card -->
      <div :class="[
        'relative overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02]',
        isDark
          ? 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
          : 'bg-white border border-gray-200/50 shadow-xl shadow-gray-200/50'
      ]">
        <div class="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
        <div class="relative">
          <div class="flex items-center gap-3 mb-4">
            <div :class="[
              'w-12 h-12 rounded-xl flex items-center justify-center',
              isDark ? 'bg-amber-500/20' : 'bg-amber-100'
            ]">
              <svg v-if="isDark" class="w-6 h-6 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
              <svg v-else class="w-6 h-6 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <div>
              <h3 :class="['font-semibold', isDark ? 'text-white' : 'text-gray-900']">主题设置</h3>
              <p :class="['text-sm', isDark ? 'text-gray-400' : 'text-gray-500']">切换明暗模式</p>
            </div>
          </div>
          <div :class="[
            'p-4 rounded-xl mb-4',
            isDark ? 'bg-gray-800/50' : 'bg-gray-50'
          ]">
            <div class="flex items-center justify-between">
              <span :class="['font-medium', isDark ? 'text-white' : 'text-gray-900']">
                当前主题
              </span>
              <span :class="[
                'px-3 py-1 rounded-full text-sm font-medium',
                isDark
                  ? 'bg-gray-700 text-gray-300'
                  : 'bg-amber-100 text-amber-700'
              ]">
                {{ state.theme === 'dark' ? '深色模式' : '浅色模式' }}
              </span>
            </div>
          </div>
          <button
            @click="toggleTheme"
            class="w-full py-2.5 px-4 rounded-xl font-medium transition-all duration-200 bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 hover:shadow-lg hover:shadow-amber-500/25 active:scale-95"
          >
            <span class="flex items-center justify-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              切换主题
            </span>
          </button>
        </div>
      </div>

      <!-- Counter Card -->
      <div :class="[
        'relative overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02]',
        isDark
          ? 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
          : 'bg-white border border-gray-200/50 shadow-xl shadow-gray-200/50'
      ]">
        <div class="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
        <div class="relative">
          <div class="flex items-center gap-3 mb-4">
            <div :class="[
              'w-12 h-12 rounded-xl flex items-center justify-center',
              isDark ? 'bg-emerald-500/20' : 'bg-emerald-100'
            ]">
              <svg class="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
              </svg>
            </div>
            <div>
              <h3 :class="['font-semibold', isDark ? 'text-white' : 'text-gray-900']">计数器</h3>
              <p :class="['text-sm', isDark ? 'text-gray-400' : 'text-gray-500']">跨应用状态同步</p>
            </div>
          </div>
          <div :class="[
            'p-4 rounded-xl mb-4 text-center',
            isDark ? 'bg-gray-800/50' : 'bg-gray-50'
          ]">
            <span class="text-5xl font-bold bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
              {{ state.count }}
            </span>
          </div>
          <button
            @click="incrementCount"
            class="w-full py-2.5 px-4 rounded-xl font-medium transition-all duration-200 bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 hover:shadow-lg hover:shadow-emerald-500/25 active:scale-95"
          >
            <span class="flex items-center justify-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              增加计数
            </span>
          </button>
        </div>
      </div>
    </div>

    <!-- Tips Section -->
    <div :class="[
      'rounded-2xl p-6 sm:p-8',
      isDark
        ? 'bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-gray-700/50'
        : 'bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100'
    ]">
      <div class="flex items-start gap-4">
        <div :class="[
          'flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center',
          isDark ? 'bg-emerald-500/20' : 'bg-emerald-100'
        ]">
          <svg class="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <h3 :class="['text-lg font-semibold mb-3', isDark ? 'text-white' : 'text-gray-900']">
            使用说明
          </h3>
          <ul class="space-y-2">
            <li class="flex items-start gap-2">
              <svg class="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              <span :class="isDark ? 'text-gray-300' : 'text-gray-600'">
                点击顶部导航栏切换到不同的子应用
              </span>
            </li>
            <li class="flex items-start gap-2">
              <svg class="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              <span :class="isDark ? 'text-gray-300' : 'text-gray-600'">
                在主应用修改全局状态，所有子应用会同步更新
              </span>
            </li>
            <li class="flex items-start gap-2">
              <svg class="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              <span :class="isDark ? 'text-gray-300' : 'text-gray-600'">
                在任意子应用中修改状态，主应用和其他子应用也会实时同步
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>
