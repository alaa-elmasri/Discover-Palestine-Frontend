<script setup>
import { ref } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { Eye, EyeOff, Mail, Lock, ArrowRight, User } from 'lucide-vue-next'

import { registerUser, loginUser, loginAdmin, logout } from '../utils/auth'

const router = useRouter()
const route = useRoute()

const mode = ref('login')
const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const isLoading = ref(false)

// تغيير وضع الصفحة
function changeMode(newMode) {
  mode.value = newMode
  name.value = ''
  email.value = ''
  password.value = ''
  confirmPassword.value = ''
  showPassword.value = false
  errorMessage.value = ''
  successMessage.value = ''
}

// معالجة تسجيل الدخول وإنشاء الحساب
async function handleSubmit() {
  if (isLoading.value) return

  errorMessage.value = ''
  successMessage.value = ''

  const cleanEmail = email.value.trim().toLowerCase()

  if (!cleanEmail || !password.value) {
    errorMessage.value = 'يرجى إدخال البريد الإلكتروني وكلمة المرور.'
    return
  }

  if (mode.value === 'register') {
    if (!name.value.trim()) {
      errorMessage.value = 'يرجى إدخال الاسم الكامل.'
      return
    }

    if (password.value.length < 8) {
      errorMessage.value = 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.'
      return
    }

    if (password.value !== confirmPassword.value) {
      errorMessage.value = 'كلمتا المرور غير متطابقتين.'
      return
    }
  }

  isLoading.value = true

  try {
    let result

    // إنشاء حساب جديد
    if (mode.value === 'register') {
      result = await registerUser(
        name.value.trim(),
        cleanEmail,
        password.value,
        confirmPassword.value,
      )
    }
    // تسجيل دخول المدير
    else if (mode.value === 'admin') {
      result = await loginAdmin(cleanEmail, password.value)
    }
    // تسجيل دخول المستخدم العادي
    else {
      result = await loginUser(cleanEmail, password.value)
    }

    // التحقق من نتيجة العملية
    if (!result?.success || !result?.user) {
      errorMessage.value = result?.message || 'تعذر إكمال تسجيل الدخول.'
      return
    }

    // منع المدير من الدخول عبر واجهة المستخدم العادي
    if (mode.value === 'login' && result.user.role === 'admin') {
      await logout()

      errorMessage.value = 'يرجى استخدام خيار دخول المدير لهذا الحساب.'
      return
    }

    // التأكد من صلاحيات المدير
    if (mode.value === 'admin' && result.user.role !== 'admin') {
      await logout()

      errorMessage.value = 'هذا الحساب لا يمتلك صلاحيات المدير.'
      return
    }

    successMessage.value =
      mode.value === 'register' ? 'تم إنشاء الحساب بنجاح.' : 'تم تسجيل الدخول بنجاح.'

    // الوجهة الافتراضية
    let destination = mode.value === 'admin' ? '/admin' : '/'

    // استعادة الصفحة التي طلبها المستخدم قبل تسجيل الدخول
    const requestedRedirect = route.query.redirect

    if (
      typeof requestedRedirect === 'string' &&
      requestedRedirect.startsWith('/') &&
      !requestedRedirect.startsWith('//') &&
      requestedRedirect !== '/login'
    ) {
      destination = requestedRedirect
    }

    // الحساب الجديد ينتقل إلى الصفحة الرئيسية
    if (mode.value === 'register') {
      destination = '/'
    }

    await router.replace(destination)
  } catch (error) {
    console.error('Login request failed:', error)

    errorMessage.value = error.message || 'تعذر الاتصال بالخادم. تأكدي من تشغيل Laravel.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-[#F8F7F2]" dir="rtl">
    <header class="border-b border-gray-100 bg-white">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <RouterLink to="/" class="flex items-center gap-3">
          <img
            src="/palestine-logo.png"
            alt="شعار اكتشف فلسطين"
            class="h-14 w-14 rounded-xl object-contain"
          />

          <div>
            <h1 class="text-lg font-extrabold text-[#176B45]">اكتشف فلسطين</h1>
            <p class="text-[10px] tracking-wider text-gray-400">DISCOVER PALESTINE</p>
          </div>
        </RouterLink>

        <RouterLink
          to="/"
          class="flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-[#176B45]"
        >
          <ArrowRight :size="17" />
          العودة للرئيسية
        </RouterLink>
      </div>
    </header>

    <main class="flex min-h-[calc(100vh-76px)] items-center justify-center px-5 py-12">
      <div
        class="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-[#123D2B]/10 lg:grid-cols-2"
      >
        <div class="px-7 py-12 sm:px-12 lg:py-16">
          <div class="mb-8">
            <span
              class="inline-block rounded-full bg-[#176B45]/10 px-4 py-2 text-xs font-bold text-[#176B45]"
            >
              مرحبًا بك
            </span>

            <h2 class="mt-5 text-3xl font-extrabold text-[#123D2B]">
              {{
                mode === 'register'
                  ? 'إنشاء حساب جديد'
                  : mode === 'admin'
                    ? 'دخول المدير'
                    : 'تسجيل الدخول'
              }}
            </h2>

            <p class="mt-3 text-sm leading-7 text-gray-500">
              {{
                mode === 'register'
                  ? 'أنشئ حسابك وابدأ رحلتك في اكتشاف فلسطين.'
                  : 'سجّل دخولك لمتابعة رحلتك في اكتشاف التراث الفلسطيني.'
              }}
            </p>
          </div>

          <div class="mb-7 grid grid-cols-3 gap-2 rounded-xl bg-gray-100 p-1">
            <button
              type="button"
              @click="changeMode('login')"
              class="rounded-lg px-2 py-3 text-xs font-bold transition"
              :class="
                mode === 'login'
                  ? 'bg-white text-[#176B45] shadow-sm'
                  : 'text-gray-500 hover:text-[#176B45]'
              "
            >
              دخول المستخدم
            </button>

            <button
              type="button"
              @click="changeMode('register')"
              class="rounded-lg px-2 py-3 text-xs font-bold transition"
              :class="
                mode === 'register'
                  ? 'bg-white text-[#176B45] shadow-sm'
                  : 'text-gray-500 hover:text-[#176B45]'
              "
            >
              حساب جديد
            </button>

            <button
              type="button"
              @click="changeMode('admin')"
              class="rounded-lg px-2 py-3 text-xs font-bold transition"
              :class="
                mode === 'admin'
                  ? 'bg-white text-[#176B45] shadow-sm'
                  : 'text-gray-500 hover:text-[#176B45]'
              "
            >
              دخول المدير
            </button>
          </div>

          <form class="space-y-5" @submit.prevent="handleSubmit">
            <div v-if="mode === 'register'">
              <label for="name" class="mb-2 block text-sm font-bold text-gray-700">
                الاسم الكامل
              </label>

              <div
                class="flex items-center gap-3 rounded-xl border border-gray-200 bg-[#FAFAF8] px-4 focus-within:border-[#176B45]"
              >
                <User :size="19" class="shrink-0 text-[#176B45]" />

                <input
                  id="name"
                  v-model="name"
                  type="text"
                  placeholder="أدخل اسمك الكامل"
                  autocomplete="name"
                  class="w-full bg-transparent py-4 text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <label for="email" class="mb-2 block text-sm font-bold text-gray-700">
                البريد الإلكتروني
              </label>

              <div
                class="flex items-center gap-3 rounded-xl border border-gray-200 bg-[#FAFAF8] px-4 focus-within:border-[#176B45]"
              >
                <Mail :size="19" class="shrink-0 text-[#176B45]" />

                <input
                  id="email"
                  v-model="email"
                  type="email"
                  placeholder="example@email.com"
                  autocomplete="email"
                  required
                  class="w-full bg-transparent py-4 text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <label for="password" class="mb-2 block text-sm font-bold text-gray-700">
                كلمة المرور
              </label>

              <div
                class="flex items-center gap-3 rounded-xl border border-gray-200 bg-[#FAFAF8] px-4 focus-within:border-[#176B45]"
              >
                <Lock :size="19" class="shrink-0 text-[#176B45]" />

                <input
                  id="password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="أدخل كلمة المرور"
                  :autocomplete="mode === 'register' ? 'new-password' : 'current-password'"
                  required
                  class="w-full bg-transparent py-4 text-sm outline-none"
                />

                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="shrink-0 text-gray-400 hover:text-[#176B45]"
                  :aria-label="showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'"
                >
                  <EyeOff v-if="showPassword" :size="19" />
                  <Eye v-else :size="19" />
                </button>
              </div>
            </div>

            <div v-if="mode === 'register'">
              <label for="confirmPassword" class="mb-2 block text-sm font-bold text-gray-700">
                تأكيد كلمة المرور
              </label>

              <div
                class="flex items-center gap-3 rounded-xl border border-gray-200 bg-[#FAFAF8] px-4 focus-within:border-[#176B45]"
              >
                <Lock :size="19" class="shrink-0 text-[#176B45]" />

                <input
                  id="confirmPassword"
                  v-model="confirmPassword"
                  type="password"
                  placeholder="أعد كتابة كلمة المرور"
                  autocomplete="new-password"
                  required
                  class="w-full bg-transparent py-4 text-sm outline-none"
                />
              </div>
            </div>

            <p
              v-if="errorMessage"
              class="whitespace-pre-line rounded-xl bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
              role="alert"
            >
              {{ errorMessage }}
            </p>

            <p
              v-if="successMessage"
              class="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700"
              role="status"
            >
              {{ successMessage }}
            </p>

            <button
              type="submit"
              :disabled="isLoading"
              class="w-full rounded-xl bg-[#176B45] py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#123D2B] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {{
                isLoading
                  ? 'جارٍ التحقق من البيانات...'
                  : mode === 'register'
                    ? 'إنشاء الحساب'
                    : 'تسجيل الدخول'
              }}
            </button>
          </form>

          <p class="mt-7 text-center text-xs leading-6 text-gray-400">
            اكتشف فلسطين، أرض التاريخ والحضارة.
          </p>
        </div>

        <div
          class="relative hidden min-h-[600px] flex-col justify-between overflow-hidden bg-[#123D2B] p-12 text-white lg:flex"
        >
          <div
            class="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#D5B77A]/15 blur-3xl"
          ></div>

          <div
            class="absolute -bottom-24 -right-20 h-80 w-80 rounded-full bg-[#176B45]/60 blur-3xl"
          ></div>

          <div class="relative z-10">
            <span
              class="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs text-[#E8D5A8]"
            >
              تراث وهوية وحضارة
            </span>

            <h2 class="mt-10 text-4xl font-extrabold leading-relaxed">
              فلسطين...
              <span class="block text-[#D5B77A]"> حكاية أرض لا تنتهي </span>
            </h2>

            <p class="mt-6 max-w-sm text-sm leading-9 text-gray-300">
              اكتشف المدن الفلسطينية، وتعرّف على معالمها التاريخية وأكلاتها الشعبية وملابسها
              التراثية وحرفها اليدوية.
            </p>
          </div>

          <div class="relative z-10 border-t border-white/20 pt-6">
            <p class="text-sm font-semibold text-[#D5B77A]">Discover Palestine</p>
            <p class="mt-2 text-xs text-gray-400">تراث عريق وهوية ثقافية باقية.</p>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
