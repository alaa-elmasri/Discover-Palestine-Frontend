<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { getCurrentUser, logout as logoutUser } from '../../utils/auth'

const route = useRoute()
const router = useRouter()
const { locale, t } = useI18n()

const isMenuOpen = ref(false)
const currentUser = ref(getCurrentUser())
const isLoggingOut = ref(false)

const isAdminRoute = computed(() => route.path.startsWith('/admin'))

const isLoggedIn = computed(() => !!currentUser.value)

const userName = computed(() => currentUser.value?.name || '')

const logoutLabel = computed(() => (locale.value === 'ar' ? 'تسجيل الخروج' : 'Logout'))

const navLinks = computed(() => [
  { title: t('nav.home'), to: '/' },
  { title: t('nav.cities'), to: '/cities' },
  { title: t('nav.landmarks'), to: '/landmarks' },
  { title: t('nav.foods'), to: '/foods' },
  { title: t('nav.clothing'), to: '/clothing' },
  { title: t('nav.handicrafts'), to: '/handicrafts' },
])

watch(
  () => route.fullPath,
  () => {
    currentUser.value = getCurrentUser()
    closeMenu()
  },
)

function closeMenu() {
  isMenuOpen.value = false
}

function toggleLanguage() {
  locale.value = locale.value === 'ar' ? 'en' : 'ar'
}

function isActive(path) {
  if (path === '/') {
    return route.path === '/'
  }

  return route.path === path || route.path.startsWith(`${path}/`)
}

async function handleLogout() {
  if (isLoggingOut.value) return

  isLoggingOut.value = true

  try {
    await logoutUser()

    currentUser.value = null
    closeMenu()

    await router.push('/')
  } catch (error) {
    currentUser.value = getCurrentUser()

    if (!currentUser.value) {
      closeMenu()
      await router.push('/')
    }

    alert(
      locale.value === 'ar'
        ? 'تعذر إكمال تسجيل الخروج من الخادم. تم تحديث حالة الجلسة محليًا.'
        : 'Could not complete server logout. The local session has been cleared.',
    )

    console.error('Logout error:', error)
  } finally {
    isLoggingOut.value = false
  }
}
</script>

<template>
  <!-- Navigation Header -->
  <header
    :class="[
      'z-[100] w-full border-b border-gray-100 bg-white/95 shadow-sm backdrop-blur-md',
      isAdminRoute ? 'sticky top-0' : 'fixed top-0 left-0 right-0',
    ]"
  >
    <nav class="relative mx-auto max-w-7xl px-3 sm:px-5 lg:px-8">
      <div class="flex h-[64px] items-center justify-between gap-2 sm:gap-3">
        <!-- Logo -->
        <RouterLink to="/" class="group flex shrink-0 items-center gap-2" @click="closeMenu">
          <img
            src="/palestine-logo.png"
            :alt="t('app.name')"
            class="h-11 w-11 shrink-0 rounded-lg object-contain transition duration-300 group-hover:scale-105"
          />

          <div>
            <h1 class="text-base font-black tracking-tight text-[#176B45] sm:text-lg">
              {{ t('app.name') }}
            </h1>

            <p class="mt-0.5 text-[9px] font-medium tracking-wider text-gray-400">
              DISCOVER PALESTINE
            </p>
          </div>
        </RouterLink>

        <!-- Desktop Navigation -->
        <div class="hidden items-center gap-2 lg:flex xl:gap-4">
          <RouterLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="relative whitespace-nowrap py-2 text-[11px] font-bold transition-colors duration-300 xl:text-xs"
            :class="isActive(link.to) ? 'text-[#176B45]' : 'text-gray-600 hover:text-[#176B45]'"
          >
            {{ link.title }}

            <span
              class="absolute -bottom-1 right-0 h-[2px] rounded-full bg-[#176B45] transition-all duration-300"
              :class="isActive(link.to) ? 'w-full' : 'w-0'"
            ></span>
          </RouterLink>
        </div>

        <!-- Desktop Actions -->
        <div class="hidden shrink-0 items-center gap-2 lg:flex">
          <!-- Language Button -->
          <button
            v-if="!isAdminRoute"
            type="button"
            @click="toggleLanguage"
            class="rounded-lg border border-[#176B45] px-3 py-2 text-xs font-bold text-[#176B45] transition hover:bg-green-50"
          >
            {{ t('nav.switchLanguage') }}
          </button>

          <!-- Logged In User -->
          <template v-if="isLoggedIn">
            <span class="max-w-28 truncate text-xs font-bold text-gray-700">
              {{ userName }}
            </span>

            <button
              type="button"
              :disabled="isLoggingOut"
              @click="handleLogout"
              class="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {{
                isLoggingOut ? (locale === 'ar' ? 'جارٍ الخروج...' : 'Logging out...') : logoutLabel
              }}
            </button>
          </template>

          <!-- Login Button -->
          <RouterLink
            v-else
            to="/login"
            class="inline-flex items-center gap-1.5 rounded-lg bg-[#176B45] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[#105437] hover:shadow-md"
          >
            <span>{{ t('nav.login') }}</span>
            <span>←</span>
          </RouterLink>
        </div>

        <!-- Mobile Menu Button -->
        <button
          type="button"
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-xl text-[#176B45] transition hover:border-[#176B45] hover:bg-green-50 lg:hidden"
          :aria-expanded="isMenuOpen"
          aria-controls="mobile-navigation"
          :aria-label="isMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')"
          @click="isMenuOpen = !isMenuOpen"
        >
          {{ isMenuOpen ? '✕' : '☰' }}
        </button>
      </div>

      <!-- Mobile Navigation -->
      <div
        v-if="isMenuOpen"
        id="mobile-navigation"
        class="absolute left-0 right-0 top-full border-t border-gray-100 bg-white px-3 py-3 shadow-lg lg:hidden"
      >
        <div class="flex flex-col gap-1">
          <RouterLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="flex items-center justify-between rounded-lg px-3 py-2.5 text-xs font-bold transition duration-200"
            :class="
              isActive(link.to)
                ? 'bg-green-50 text-[#176B45]'
                : 'text-gray-600 hover:bg-gray-50 hover:text-[#176B45]'
            "
            @click="closeMenu"
          >
            {{ link.title }}

            <span v-if="isActive(link.to)" class="text-[#176B45]">←</span>
          </RouterLink>

          <!-- Mobile Language Button -->
          <button
            v-if="!isAdminRoute"
            type="button"
            @click="toggleLanguage"
            class="mt-2 rounded-lg border border-[#176B45] px-3 py-2.5 text-center text-xs font-bold text-[#176B45] transition hover:bg-green-50"
          >
            {{ t('nav.switchLanguage') }}
          </button>

          <!-- Mobile Logged In User -->
          <template v-if="isLoggedIn">
            <div
              class="mt-2 rounded-lg bg-green-50 px-3 py-2.5 text-center text-xs font-bold text-[#176B45]"
            >
              {{ userName }}
            </div>

            <button
              type="button"
              :disabled="isLoggingOut"
              @click="handleLogout"
              class="mt-1 flex items-center justify-center rounded-lg border border-red-200 px-3 py-2.5 text-center text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {{
                isLoggingOut ? (locale === 'ar' ? 'جارٍ الخروج...' : 'Logging out...') : logoutLabel
              }}
            </button>
          </template>

          <!-- Mobile Login Button -->
          <RouterLink
            v-else
            to="/login"
            class="mt-2 flex items-center justify-center gap-2 rounded-lg bg-[#176B45] px-3 py-2.5 text-center text-xs font-bold text-white transition hover:bg-[#105437]"
            @click="closeMenu"
          >
            {{ t('nav.login') }}
            <span>←</span>
          </RouterLink>
        </div>
      </div>
    </nav>
  </header>

  <!-- Space reserved for the fixed visitor navbar -->
  <div v-if="!isAdminRoute" class="h-16"></div>
</template>
