<script setup>
import { computed, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import { useNetworkStatus } from './composables/useNetworkStatus'

const { isOffline, isChecking, serverUnavailable, retryConnection } = useNetworkStatus()

const { locale, t } = useI18n()

const direction = computed(() => (locale.value === 'ar' ? 'rtl' : 'ltr'))

watchEffect(() => {
  document.documentElement.lang = locale.value
  document.documentElement.dir = direction.value
})
</script>

<template>
  <div class="min-h-screen bg-[#F8F7F2]" :dir="direction">
    <RouterView />

    <Transition name="connection">
      <div
        v-if="isOffline || isChecking || serverUnavailable"
        class="fixed bottom-5 right-1/2 z-[9999] w-[calc(100%-32px)] max-w-md translate-x-1/2 rounded-2xl border border-gray-200 bg-white p-5 shadow-xl"
        role="status"
        aria-live="polite"
      >
        <div class="flex items-start gap-3">
          <div
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-xl"
          >
            📡
          </div>

          <div class="flex-1">
            <h3 class="mb-1 font-bold text-gray-900">
              {{ isOffline ? t('connection.offline') : t('connection.unstable') }}
            </h3>

            <p class="text-sm leading-6 text-gray-600">
              <template v-if="isOffline">
                {{ t('connection.checkInternet') }}
              </template>

              <template v-else-if="isChecking">
                {{ t('connection.checking') }}
              </template>

              <template v-else>
                {{ t('connection.serverUnavailable') }}
              </template>
            </p>

            <button
              v-if="!isOffline && serverUnavailable"
              type="button"
              @click="retryConnection"
              class="mt-3 rounded-lg bg-[#176B45] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#105437]"
            >
              {{ t('connection.retry') }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.connection-enter-active,
.connection-leave-active {
  transition: all 0.3s ease;
}

.connection-enter-from,
.connection-leave-to {
  opacity: 0;
  transform: translate(50%, 20px);
}
</style>
