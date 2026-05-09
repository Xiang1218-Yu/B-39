<script setup lang="ts">
import { qiankunWindow } from 'vite-plugin-qiankun/dist/helper'
import { state } from '../store/globalState'
import { computed } from 'vue'

const isQiankun = qiankunWindow.__POWERED_BY_QIANKUN__
const isDark = computed(() => state.theme === 'dark')
</script>

<template>
  <div class="p-6">
    <!-- Title -->
    <div class="flex items-center gap-3 mb-6">
      <div :class="[
        'w-10 h-10 rounded-xl flex items-center justify-center',
        isDark ? 'bg-emerald-500/20' : 'bg-emerald-100'
      ]">
        <svg class="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <div>
        <h2 :class="['text-xl font-bold', isDark ? 'text-white' : 'text-gray-900']">
          子应用 3 - 关于
        </h2>
        <p :class="['text-sm', isDark ? 'text-gray-400' : 'text-gray-500']">
          应用信息与技术栈
        </p>
      </div>
    </div>

    <!-- Environment Card -->
    <div :class="[
      'rounded-xl p-5 mb-6 transition-all duration-300',
      isDark
        ? 'bg-emerald-500/10 border border-emerald-500/20'
        : 'bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100'
    ]">
      <h3 :class="['font-semibold mb-4 flex items-center gap-2', isDark ? 'text-emerald-400' : 'text-emerald-600']">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
        </svg>
        运行环境
      </h3>
      <div :class="[
        'flex items-center gap-3 p-4 rounded-lg',
        isDark ? 'bg-gray-800/50' : 'bg-white/80'
      ]">
        <div :class="[
          'w-10 h-10 rounded-lg flex items-center justify-center',
          isQiankun
            ? 'bg-gradient-to-br from-emerald-400 to-teal-500'
            : 'bg-gradient-to-br from-amber-400 to-orange-500'
        ]">
          <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
          </svg>
        </div>
        <div>
          <p :class="['font-medium', isDark ? 'text-white' : 'text-gray-900']">
            {{ isQiankun ? 'Qiankun 微前端环境' : '独立运行环境' }}
          </p>
          <p :class="['text-sm', isDark ? 'text-gray-400' : 'text-gray-500']">
            {{ isQiankun ? '作为子应用嵌入主应用运行' : '独立启动运行中' }}
          </p>
        </div>
        <span :class="[
          'ml-auto px-3 py-1 rounded-full text-xs font-medium',
          isQiankun
            ? isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-700'
            : isDark ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-700'
        ]">
          {{ isQiankun ? 'Embedded' : 'Standalone' }}
        </span>
      </div>
    </div>

    <!-- Tech Stack -->
    <div :class="[
      'rounded-xl p-5 mb-6 transition-all duration-300',
      isDark
        ? 'bg-gray-800/50 border border-gray-700/50'
        : 'bg-white border border-gray-200'
    ]">
      <h3 :class="['font-semibold mb-4 flex items-center gap-2', isDark ? 'text-white' : 'text-gray-900']">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
        技术栈
      </h3>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div v-for="(tech, index) in [
          { name: 'Vue 3', color: 'emerald', icon: 'V' },
          { name: 'Vite', color: 'purple', icon: '⚡' },
          { name: 'TypeScript', color: 'blue', icon: 'TS' },
          { name: 'Vue Router', color: 'cyan', icon: 'R' },
          { name: 'Qiankun', color: 'teal', icon: 'Q' },
          { name: 'Tailwind', color: 'sky', icon: 'T' }
        ]"
          :key="index"
          :class="[
            'flex items-center gap-2 p-3 rounded-lg transition-all duration-200 hover:scale-105',
            isDark ? 'bg-gray-700/50 hover:bg-gray-700' : 'bg-gray-50 hover:bg-gray-100'
          ]"
        >
          <div :class="[
            'w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold',
            tech.color === 'emerald' ? (isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600') : '',
            tech.color === 'purple' ? (isDark ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-600') : '',
            tech.color === 'blue' ? (isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600') : '',
            tech.color === 'cyan' ? (isDark ? 'bg-cyan-500/20 text-cyan-400' : 'bg-cyan-100 text-cyan-600') : '',
            tech.color === 'teal' ? (isDark ? 'bg-teal-500/20 text-teal-400' : 'bg-teal-100 text-teal-600') : '',
            tech.color === 'sky' ? (isDark ? 'bg-sky-500/20 text-sky-400' : 'bg-sky-100 text-sky-600') : ''
          ]">
            {{ tech.icon }}
          </div>
          <span :class="['text-sm font-medium', isDark ? 'text-gray-200' : 'text-gray-700']">
            {{ tech.name }}
          </span>
        </div>
      </div>
    </div>

    <!-- Back Link -->
    <router-link
      to="/"
      :class="[
        'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
        isDark
          ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20'
          : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200'
      ]"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
      </svg>
      返回首页
    </router-link>
  </div>
</template>
