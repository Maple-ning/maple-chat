<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router';

import { appConfig } from '@/config';
</script>

<template>
  <div class="min-h-screen bg-gray-50 transition-colors dark:bg-gray-950">
    <header
      class="sticky top-0 z-10 border-b border-gray-200 bg-white/90 backdrop-blur dark:border-gray-800 dark:bg-gray-900/90"
    >
      <div class="mx-auto flex max-w-4xl items-center justify-between gap-4 px-6 py-4">
        <RouterLink to="/" class="text-lg font-semibold text-gray-900 dark:text-gray-100">
          {{ appConfig.appTitle }}
        </RouterLink>
        <a
          class="text-sm text-blue-600 hover:underline dark:text-blue-400"
          :href="appConfig.mainSitePath"
        >
          枫叶小站
        </a>
      </div>
    </header>
    <main class="mx-auto max-w-4xl px-6 py-6">
      <RouterView />
    </main>
  </div>
</template>
