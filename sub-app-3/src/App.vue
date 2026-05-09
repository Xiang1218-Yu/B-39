<script setup lang="ts">
import { state } from './store/globalState'
import { computed } from 'vue'

const isDark = computed(() => state.theme === 'dark')
</script>

<template>
  <div
    class="sub-app-3 m-4 sm:m-6 rounded-2xl overflow-hidden transition-all duration-300"
    :class="[
      isDark
        ? 'bg-gradient-to-br from-gray-800 to-gray-900 border border-emerald-500/30'
        : 'bg-white border border-emerald-200 shadow-xl shadow-emerald-100/50'
    ]"
  >
    <!-- App Header -->
    <div class="relative overflow-hidden">
      <div class="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
      <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00eiIvPjwvZz48L2c+PC9zdmc+')] opacity-30"></div>
      <div class="relative px-4 py-3 flex items-center gap-3">
        <div class="w-8 h-8 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center">
          <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2z" />
          </svg>
        </div>
        <div>
          <h2 class="text-white font-semibold text-sm">子应用 3</h2>
          <p class="text-white/70 text-xs">Emerald Theme</p>
        </div>
        <div class="ml-auto flex items-center gap-2">
          <span class="px-2 py-0.5 rounded-full bg-white/20 text-white text-xs font-medium backdrop-blur">
            Active
          </span>
        </div>
      </div>
    </div>

    <!-- Content -->
    <router-view />
  </div>
</template>
