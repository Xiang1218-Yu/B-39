<script setup lang="ts">
import { state, incrementCount } from "../store/globalState";
import { computed } from "vue";

const isDark = computed(() => state.theme === "dark");
</script>

<template>
  <div class="p-6">
    <!-- Title -->
    <div class="flex items-center gap-3 mb-6">
      <div
        :class="[
          'w-10 h-10 rounded-xl flex items-center justify-center',
          isDark ? 'bg-emerald-500/20' : 'bg-emerald-100',
        ]"
      >
        <svg
          class="w-5 h-5 text-emerald-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
          />
        </svg>
      </div>
      <div>
        <h2
          :class="[
            'text-xl font-bold',
            isDark ? 'text-white' : 'text-gray-900',
          ]"
        >
          子应用 3 - 首页
        </h2>
        <p :class="['text-sm', isDark ? 'text-gray-400' : 'text-gray-500']">
          全局状态同步演示
        </p>
      </div>
    </div>

    <!-- State Card -->
    <div
      :class="[
        'rounded-xl p-5 mb-6 transition-all duration-300',
        isDark
          ? 'bg-emerald-500/10 border border-emerald-500/20'
          : 'bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100',
      ]"
    >
      <h3
        :class="[
          'font-semibold mb-4 flex items-center gap-2',
          isDark ? 'text-emerald-400' : 'text-emerald-600',
        ]"
      >
        <svg
          class="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
        当前全局状态
      </h3>

      <div class="space-y-3">
        <!-- User -->
        <div
          :class="[
            'flex items-center justify-between p-3 rounded-lg',
            isDark ? 'bg-gray-800/50' : 'bg-white/80',
          ]"
        >
          <div class="flex items-center gap-3">
            <div
              :class="[
                'w-8 h-8 rounded-full flex items-center justify-center',
                state.user
                  ? 'bg-gradient-to-br from-emerald-400 to-teal-500'
                  : isDark
                    ? 'bg-gray-700'
                    : 'bg-gray-200',
              ]"
            >
              <span v-if="state.user" class="text-xs text-white font-medium">
                {{ state.user.name?.charAt(0) }}
              </span>
              <svg
                v-else
                class="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <div>
              <p
                :class="[
                  'text-sm font-medium',
                  isDark ? 'text-white' : 'text-gray-900',
                ]"
              >
                用户
              </p>
              <p
                :class="['text-xs', isDark ? 'text-gray-400' : 'text-gray-500']"
              >
                {{
                  state.user
                    ? `${state.user.name} (${state.user.role})`
                    : "未登录"
                }}
              </p>
            </div>
          </div>
        </div>

        <!-- Theme -->
        <div
          :class="[
            'flex items-center justify-between p-3 rounded-lg',
            isDark ? 'bg-gray-800/50' : 'bg-white/80',
          ]"
        >
          <div class="flex items-center gap-3">
            <div
              :class="[
                'w-8 h-8 rounded-full flex items-center justify-center',
                isDark ? 'bg-gray-700' : 'bg-amber-100',
              ]"
            >
              <svg
                v-if="isDark"
                class="w-4 h-4 text-amber-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                />
              </svg>
              <svg
                v-else
                class="w-4 h-4 text-amber-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            </div>
            <div>
              <p
                :class="[
                  'text-sm font-medium',
                  isDark ? 'text-white' : 'text-gray-900',
                ]"
              >
                主题
              </p>
              <p
                :class="['text-xs', isDark ? 'text-gray-400' : 'text-gray-500']"
              >
                {{ state.theme === "dark" ? "深色模式" : "浅色模式" }}
              </p>
            </div>
          </div>
          <span
            :class="[
              'px-2 py-1 rounded-full text-xs font-medium',
              isDark
                ? 'bg-gray-700 text-gray-300'
                : 'bg-amber-100 text-amber-700',
            ]"
          >
            {{ state.theme }}
          </span>
        </div>

        <!-- Counter -->
        <div
          :class="[
            'flex items-center justify-between p-3 rounded-lg',
            isDark ? 'bg-gray-800/50' : 'bg-white/80',
          ]"
        >
          <div class="flex items-center gap-3">
            <div
              :class="[
                'w-8 h-8 rounded-full flex items-center justify-center',
                isDark ? 'bg-emerald-500/20' : 'bg-emerald-100',
              ]"
            >
              <span class="text-sm font-bold text-emerald-500">{{
                state.count
              }}</span>
            </div>
            <div>
              <p
                :class="[
                  'text-sm font-medium',
                  isDark ? 'text-white' : 'text-gray-900',
                ]"
              >
                计数器
              </p>
              <p
                :class="['text-xs', isDark ? 'text-gray-400' : 'text-gray-500']"
              >
                全局共享数值
              </p>
            </div>
          </div>
          <button
            @click="incrementCount"
            class="px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 hover:shadow-lg hover:shadow-emerald-500/25 active:scale-95"
          >
            <span class="flex items-center gap-1">
              <svg
                class="w-3 h-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
              1
            </span>
          </button>
        </div>
      </div>
    </div>

    <!-- Navigation -->
    <div class="flex flex-wrap gap-3">
      <router-link
        to="/about"
        :class="[
          'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
          isDark
            ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20'
            : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200',
        ]"
      >
        <span class="flex items-center gap-2">
          <svg
            class="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          关于
        </span>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.router-link-active {
  @apply !bg-gradient-to-r !from-emerald-500 !to-teal-500 !text-white !border-transparent;
}
</style>
