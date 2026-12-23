import { ref, onMounted, onUnmounted } from 'vue'

export function useNetworkStatus() {
  const isOffline = ref(!navigator.onLine)
  const isChecking = ref(false)
  const serverUnavailable = ref(false)

  let retryTimer = null
  let isReloading = false

  function stopRetry() {
    if (retryTimer) {
      clearInterval(retryTimer)
      retryTimer = null
    }
  }

  async function checkServer() {
    if (!navigator.onLine || isChecking.value || isReloading) return

    isChecking.value = true

    try {
      const response = await fetch(import.meta.env.BASE_URL, {
        method: 'GET',
        cache: 'no-store',
      })

      if (!response.ok) {
        throw new Error('Server unavailable')
      }

      stopRetry()
      serverUnavailable.value = false
      isReloading = true
      window.location.reload()
    } catch {
      serverUnavailable.value = true
    } finally {
      isChecking.value = false
    }
  }

  function handleOffline() {
    isOffline.value = true
    serverUnavailable.value = false
    stopRetry()
  }

  function handleOnline() {
    isOffline.value = false
    checkServer()

    stopRetry()
    retryTimer = setInterval(checkServer, 3000)
  }

  function retryConnection() {
    checkServer()
  }

  onMounted(() => {
    window.addEventListener('offline', handleOffline)
    window.addEventListener('online', handleOnline)

    if (!navigator.onLine) {
      handleOffline()
    }
  })

  onUnmounted(() => {
    window.removeEventListener('offline', handleOffline)
    window.removeEventListener('online', handleOnline)
    stopRetry()
  })

  return {
    isOffline,
    isChecking,
    serverUnavailable,
    retryConnection,
  }
}
