<script setup lang="ts">
import { state } from './store/globalState'
import { computed } from 'vue'

const isDark = computed(() => state.theme === 'dark')
</script>

<template>
  <div
    id="main-app"
    :class="[
      'min-h-screen flex flex-col transition-colors duration-300',
      isDark ? 'dark bg-gray-900' : 'bg-gradient-to-br from-slate-50 via-white to-emerald-50/30'
    ]"
  >
    <!-- Header -->
    <header
      :class="[
        'sticky top-0 z-50 backdrop-blur-xl border-b transition-all duration-300',
        isDark
          ? 'bg-gray-900/80 border-gray-800'
          : 'bg-white/70 border-gray-200/50 shadow-sm'
      ]"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <!-- Logo & Title -->
          <div class="flex items-center gap-3">
            <div class="relative">
              <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/25">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </div>
              <div class="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white dark:border-gray-900 animate-pulse"></div>
            </div>
            <div>
              <h1 :class="['text-lg font-bold', isDark ? 'text-white' : 'text-gray-900']">
                Qiankun
              </h1>
              <p :class="['text-xs', isDark ? 'text-gray-400' : 'text-gray-500']">
                微前端 Demo
              </p>
            </div>
          </div>

          <!-- Navigation -->
          <nav class="hidden md:flex items-center gap-1">
            <router-link
              v-for="(item, index) in [
                { path: '/', label: '首页', icon: 'home' },
                { path: '/app1', label: '应用1', color: 'rose' },
                { path: '/app2', label: '应用2', color: 'blue' },
                { path: '/app3', label: '应用3', color: 'emerald' }
              ]"
              :key="index"
              :to="item.path"
              :class="[
                'relative px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 group',
                isDark ? 'hover:bg-white/5' : 'hover:bg-gray-100'
              ]"
            >
              <span
                :class="[
                  'relative z-10',
                  isDark ? 'text-gray-300 group-hover:text-white' : 'text-gray-600 group-hover:text-gray-900'
                ]"
              >
                {{ item.label }}
              </span>
              <span
                v-if="item.color"
                :class="[
                  'absolute left-2 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full opacity-60',
                  item.color === 'rose' ? 'bg-rose-500' : '',
                  item.color === 'blue' ? 'bg-blue-500' : '',
                  item.color === 'emerald' ? 'bg-emerald-500' : ''
                ]"
              ></span>
            </router-link>
          </nav>

          <!-- User Info -->
          <div class="flex items-center gap-4">
            <div
              v-if="state.user"
              :class="[
                'flex items-center gap-2 px-3 py-1.5 rounded-full',
                isDark ? 'bg-white/5' : 'bg-gray-100'
              ]"
            >
              <div class="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                <span class="text-xs text-white font-medium">
                  {{ state.user.name?.charAt(0) }}
                </span>
              </div>
              <span :class="['text-sm font-medium', isDark ? 'text-gray-200' : 'text-gray-700']">
                {{ state.user.name }}
              </span>
            </div>

            <!-- Mobile Menu Button -->
            <button
              class="md:hidden p-2 rounded-lg"
              :class="isDark ? 'hover:bg-white/5' : 'hover:bg-gray-100'"
            >
              <svg class="w-5 h-5" :class="isDark ? 'text-gray-300' : 'text-gray-600'" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Mobile Navigation -->
      <div class="md:hidden border-t" :class="isDark ? 'border-gray-800' : 'border-gray-200/50'">
        <div class="px-4 py-2 flex gap-2 overflow-x-auto">
          <router-link
            v-for="(item, index) in [
              { path: '/', label: '首页' },
              { path: '/app1', label: '应用1', color: 'rose' },
              { path: '/app2', label: '应用2', color: 'blue' },
              { path: '/app3', label: '应用3', color: 'emerald' }
            ]"
            :key="index"
            :to="item.path"
            :class="[
              'flex-shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
              isDark ? 'bg-white/5 text-gray-300' : 'bg-gray-100 text-gray-600'
            ]"
          >
            {{ item.label }}
          </router-link>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1 relative">
      <!-- Background Decorations -->
      <div class="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          :class="[
            'absolute -top-40 -right-40 w-80 h-80 rounded-full blur-3xl opacity-20',
            isDark ? 'bg-emerald-500' : 'bg-emerald-300'
          ]"
        ></div>
        <div
          :class="[
            'absolute top-1/2 -left-40 w-80 h-80 rounded-full blur-3xl opacity-20',
            isDark ? 'bg-teal-500' : 'bg-teal-200'
          ]"
        ></div>
      </div>

      <!-- Router View -->
      <div class="relative z-10">
        <router-view />
      </div>

      <!-- Micro Container -->
      <div id="micro-container" class="relative z-10 min-h-[400px]"></div>
    </main>

    <!-- Footer -->
    <footer
      :class="[
        'py-6 border-t transition-colors duration-300',
        isDark ? 'bg-gray-900/50 border-gray-800' : 'bg-white/50 border-gray-200/50'
      ]"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div class="flex items-center gap-2">
            <span :class="['text-sm', isDark ? 'text-gray-500' : 'text-gray-400']">
              Powered by
            </span>
            <div class="flex items-center gap-2">
              <span :class="[
                'px-2 py-0.5 rounded text-xs font-medium',
                isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-700'
              ]">Vue 3</span>
              <span :class="[
                'px-2 py-0.5 rounded text-xs font-medium',
                isDark ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-700'
              ]">Vite</span>
              <span :class="[
                'px-2 py-0.5 rounded text-xs font-medium',
                isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-700'
              ]">Qiankun</span>
              <span :class="[
                'px-2 py-0.5 rounded text-xs font-medium',
                isDark ? 'bg-sky-500/20 text-sky-400' : 'bg-sky-100 text-sky-700'
              ]">TypeScript</span>
            </div>
          </div>
          <p :class="['text-xs', isDark ? 'text-gray-600' : 'text-gray-400']">
            Micro Frontend Architecture Demo
          </p>
        </div>
      </div>
    </footer>
  </div>
</template>

<style>
/* Active nav link styles */
.router-link-active {
  @apply !bg-emerald-500/10;
}

.router-link-active span:first-child {
  @apply !text-emerald-600 dark:!text-emerald-400 font-semibold;
}
</style>
