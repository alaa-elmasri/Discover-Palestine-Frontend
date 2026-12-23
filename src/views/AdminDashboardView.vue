<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { logout, getCurrentUser } from '../utils/auth'

import {
  LayoutDashboard,
  MapPin,
  Landmark,
  Utensils,
  Shirt,
  Palette,
  LogOut,
  ShieldCheck,
  ArrowLeft,
  BarChart3,
  Menu,
  X,
  Globe2,
  Sparkles,
  ChevronLeft,
  Users,
} from 'lucide-vue-next'

const router = useRouter()
const currentUser = getCurrentUser()
const sidebarOpen = ref(false)

const heroImage =
  'https://res.cloudinary.com/txv8dzhq/image/upload/v1797839412/%D9%84%D9%88%D8%AD_%D8%A9%D8%A7%D9%84%D8%AA%D8%AD%D9%83%D9%85.jpg'

const sections = [
  {
    title: 'المدن الفلسطينية',
    description: 'إدارة المدن الفلسطينية وتاريخها وصورها.',
    icon: MapPin,
    path: '/admin/cities',
    color: '#176B45',
    background: '#E8F1EB',
  },
  {
    title: 'المعالم التاريخية',
    description: 'توثيق المعالم والمواقع الأثرية والتاريخية.',
    icon: Landmark,
    path: '/admin/landmarks',
    color: '#A47A16',
    background: '#F5EEDC',
  },
  {
    title: 'الأكلات الشعبية',
    description: 'إدارة وصفات المطبخ الفلسطيني ومكوناته.',
    icon: Utensils,
    path: '/admin/foods',
    color: '#A6192E',
    background: '#F6E9E8',
  },
  {
    title: 'الملابس التراثية',
    description: 'توثيق الأزياء والتطريز الفلسطيني حسب المناطق.',
    icon: Shirt,
    path: '/admin/clothing',
    color: '#176B45',
    background: '#E8F1EB',
  },
  {
    title: 'الحرف اليدوية',
    description: 'إبراز الحرف والصناعات التقليدية الفلسطينية.',
    icon: Palette,
    path: '/admin/handicrafts',
    color: '#A47A16',
    background: '#F5EEDC',
  },
]

function navigateTo(path) {
  sidebarOpen.value = false
  router.push(path)
}

function openSection(section) {
  navigateTo(section.path)
}

function openAnalytics() {
  navigateTo('/admin/analytics')
}

function openUsers() {
  navigateTo('/admin/users')
}

function openHome() {
  navigateTo('/')
}

async function handleLogout() {
  try {
    await logout()
  } finally {
    router.push('/login')
  }
}
</script>

<template>
  <div class="min-h-screen bg-[#F7F4EA]" dir="rtl">
    <!-- Mobile Overlay -->
    <Transition name="fade">
      <div
        v-if="sidebarOpen"
        class="fixed inset-0 z-40 bg-black/50 md:hidden"
        @click="sidebarOpen = false"
      ></div>
    </Transition>

    <div class="min-h-screen md:flex">
      <!-- Sidebar -->
      <aside
        class="fixed inset-y-0 right-0 z-50 flex w-[260px] flex-col bg-[#183D30] text-white shadow-xl transition-transform duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 md:shadow-none"
        :class="sidebarOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'"
      >
        <!-- Brand -->
        <div class="border-b border-white/10 px-5 py-5">
          <div class="flex items-center justify-between">
            <RouterLink to="/" class="flex items-center gap-3">
              <div
                class="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white"
              >
                <img
                  src="/palestine-logo.png"
                  alt="شعار اكتشف فلسطين"
                  class="h-full w-full object-contain"
                />
              </div>

              <div>
                <h1 class="text-base font-extrabold">اكتشف فلسطين</h1>
                <p class="mt-1 text-[8px] font-semibold tracking-[2px] text-[#D6B65B]">
                  DISCOVER PALESTINE
                </p>
              </div>
            </RouterLink>

            <button
              type="button"
              class="rounded-lg p-2 text-white/70 transition hover:bg-white/10 hover:text-white md:hidden"
              aria-label="إغلاق القائمة"
              @click="sidebarOpen = false"
            >
              <X :size="20" />
            </button>
          </div>
        </div>

        <!-- Navigation -->
        <div class="flex-1 overflow-y-auto px-4 py-6">
          <p class="mb-3 px-3 text-[10px] font-bold tracking-wider text-[#D6B65B]">مساحة الإدارة</p>

          <RouterLink
            to="/admin"
            class="mb-1.5 flex items-center gap-3 rounded-xl bg-white/10 px-3.5 py-3 text-[13px] font-bold text-white"
          >
            <LayoutDashboard :size="18" />
            لوحة التحكم
          </RouterLink>

          <button
            type="button"
            @click="openAnalytics"
            class="mb-1 flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-right text-[13px] text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <BarChart3 :size="18" class="text-[#D6B65B]" />
            <span class="flex-1">إحصائيات الموقع</span>
            <ChevronLeft :size="15" class="text-white/40" />
          </button>

          <button
            type="button"
            @click="openUsers"
            class="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-right text-[13px] text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <Users :size="18" class="text-[#D6B65B]" />
            <span class="flex-1">إدارة المستخدمين</span>
            <ChevronLeft :size="15" class="text-white/40" />
          </button>

          <div class="mb-5 mt-6 border-t border-white/10"></div>

          <p class="mb-3 px-3 text-[10px] font-bold tracking-wider text-[#D6B65B]">إدارة المحتوى</p>

          <nav class="space-y-1">
            <button
              v-for="section in sections"
              :key="section.path"
              type="button"
              @click="openSection(section)"
              class="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-right text-[13px] text-white/75 transition hover:bg-white/10 hover:text-white"
            >
              <component :is="section.icon" :size="17" />
              <span class="flex-1">{{ section.title }}</span>
              <ChevronLeft :size="14" class="text-white/30" />
            </button>
          </nav>
        </div>

        <!-- Sidebar Footer -->
        <div class="border-t border-white/10 p-4">
          <div class="mb-3 rounded-xl border border-white/10 bg-white/5 p-3.5">
            <div class="mb-1.5 flex items-center gap-2 text-[#D6B65B]">
              <ShieldCheck :size="17" />
              <span class="text-[11px] font-bold">صلاحيات المدير</span>
            </div>

            <p class="text-[10px] leading-5 text-white/60">
              إدارة المحتوى والمستخدمين ومتابعة أداء الموقع.
            </p>
          </div>

          <RouterLink
            to="/"
            class="mb-1 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <Globe2 :size="17" />
            عرض الموقع
          </RouterLink>

          <button
            type="button"
            @click="handleLogout"
            class="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] text-red-200 transition hover:bg-red-500/10 hover:text-white"
          >
            <LogOut :size="17" />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="min-w-0 flex-1">
        <!-- Top Header -->
        <header
          class="sticky top-0 z-30 flex min-h-[68px] items-center justify-between border-b border-[#E8E5DC] bg-[#F7F4EA]/95 px-5 backdrop-blur-md md:px-8"
        >
          <div class="flex items-center gap-3">
            <button
              type="button"
              @click="sidebarOpen = true"
              class="rounded-xl border border-[#E5E1D7] bg-white p-2.5 text-[#183D30] shadow-sm md:hidden"
              aria-label="فتح القائمة"
            >
              <Menu :size="20" />
            </button>

            <div>
              <p class="text-[10px] font-medium text-gray-500">مساحة الإدارة / الرئيسية</p>
              <h2 class="mt-1 text-base font-extrabold text-[#183D30]">لوحة التحكم</h2>
            </div>
          </div>

          <div class="flex items-center gap-2.5">
            <div class="hidden text-left sm:block sm:text-right">
              <p class="text-xs font-bold text-[#183D30]">
                {{ currentUser?.name || 'المدير' }}
              </p>
              <p class="mt-1 text-[10px] text-gray-500">مدير الموقع</p>
            </div>

            <div
              class="flex h-9 w-9 items-center justify-center rounded-full border border-[#D6B65B]/30 bg-[#E8F1EB] text-[#176B45]"
            >
              <ShieldCheck :size="19" />
            </div>
          </div>
        </header>

        <div class="mx-auto max-w-[1400px] px-5 py-6 md:px-8 md:py-7">
          <!-- Welcome Hero with Full Background Image -->
          <section
            class="group relative mb-8 flex min-h-[300px] items-center overflow-hidden rounded-[22px] bg-[#183D30] shadow-md md:min-h-[330px]"
          >
            <!-- Full Background Image -->
            <img
              :src="heroImage"
              alt="صورة تراثية من فلسطين"
              class="absolute inset-0 h-full w-full object-cover object-center transition duration-700 group-hover:scale-[1.02]"
            />

            <!-- Gradient Overlay -->
            <div
              class="absolute inset-0 bg-gradient-to-l from-[#123D2B]/95 via-[#123D2B]/80 to-[#123D2B]/45"
            ></div>

            <!-- Extra Soft Overlay -->
            <div class="absolute inset-0 bg-[#183D30]/15"></div>

            <!-- Decorative Shapes -->
            <div
              class="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full border-[30px] border-white/[0.08]"
            ></div>
            <div
              class="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full border-[28px] border-[#D6B65B]/10"
            ></div>

            <!-- Hero Content -->
            <div class="relative z-10 max-w-3xl px-6 py-9 text-white md:px-12 md:py-12">
              <div
                class="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D6B65B]/40 bg-[#183D30]/35 px-3.5 py-2 backdrop-blur-sm"
              >
                <Sparkles :size="14" class="text-[#E5CA7E]" />
                <span class="text-[10px] font-semibold text-[#F0DFB2]">
                  مرحبًا بك في مساحة الإدارة
                </span>
              </div>

              <h3 class="text-2xl font-black leading-tight md:text-4xl">
                حكاية فلسطين
                <span class="text-[#E5CA7E]">تبدأ من هنا.</span>
              </h3>

              <p class="mt-4 max-w-2xl text-xs leading-7 text-white/85 md:text-sm md:leading-8">
                أدر التراث، وتابع أداء الموقع، وحافظ على تفاصيل الحكاية الفلسطينية. من المدن العريقة
                إلى الحرف والأكلات الشعبية، كل تفصيل يستحق أن يُروى.
              </p>

              <div class="mt-6 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  @click="openAnalytics"
                  class="inline-flex items-center gap-2 rounded-lg bg-[#D6B65B] px-4 py-2.5 text-xs font-extrabold text-[#183D30] shadow-md transition hover:-translate-y-0.5 hover:bg-[#E5CA7E]"
                >
                  <BarChart3 :size="16" />
                  متابعة الإحصائيات
                  <ArrowLeft :size="14" />
                </button>

                <button
                  type="button"
                  @click="openHome"
                  class="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  <Globe2 :size="15" />
                  استعراض الموقع
                </button>
              </div>
            </div>
          </section>

          <!-- Administration Shortcuts -->
          <section class="mb-9">
            <div class="mb-4">
              <p class="mb-1 text-[10px] font-bold tracking-wider text-[#A47A16]">ADMINISTRATION</p>

              <h3 class="text-lg font-extrabold text-[#183D30]">إدارة الموقع</h3>

              <p class="mt-1.5 text-xs text-gray-500">
                الوصول السريع إلى الإحصائيات وحسابات المستخدمين.
              </p>
            </div>

            <div class="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                @click="openAnalytics"
                class="group flex items-center gap-3 rounded-xl border border-[#E8E5DC] bg-white p-4 text-right shadow-sm transition hover:-translate-y-0.5 hover:border-[#D6B65B]/60 hover:shadow-md"
              >
                <div
                  class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#183D30] text-[#D6B65B]"
                >
                  <BarChart3 :size="21" />
                </div>

                <div class="min-w-0 flex-1">
                  <h4 class="text-sm font-extrabold text-[#183D30]">إحصائيات الموقع</h4>
                  <p class="mt-1 text-[11px] text-gray-500">
                    الزوار والزيارات والمحتوى الأكثر مشاهدة.
                  </p>
                </div>

                <ArrowLeft
                  :size="17"
                  class="shrink-0 text-gray-400 transition group-hover:text-[#176B45]"
                />
              </button>

              <button
                type="button"
                @click="openUsers"
                class="group flex items-center gap-3 rounded-xl border border-[#E8E5DC] bg-white p-4 text-right shadow-sm transition hover:-translate-y-0.5 hover:border-[#D6B65B]/60 hover:shadow-md"
              >
                <div
                  class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5EEDC] text-[#A47A16]"
                >
                  <Users :size="21" />
                </div>

                <div class="min-w-0 flex-1">
                  <h4 class="text-sm font-extrabold text-[#183D30]">إدارة المستخدمين</h4>
                  <p class="mt-1 text-[11px] text-gray-500">
                    عرض الحسابات وتعديل البيانات والصلاحيات.
                  </p>
                </div>

                <ArrowLeft
                  :size="17"
                  class="shrink-0 text-gray-400 transition group-hover:text-[#176B45]"
                />
              </button>
            </div>
          </section>

          <!-- Content Management -->
          <section>
            <div class="mb-5">
              <p class="mb-1 text-[10px] font-bold tracking-wider text-[#A47A16]">
                HERITAGE MANAGEMENT
              </p>

              <h3 class="text-lg font-extrabold text-[#183D30]">إدارة المحتوى التراثي</h3>

              <p class="mt-1.5 text-xs text-gray-500">اختر القسم الذي تريد إدارته وتحديث محتواه.</p>
            </div>

            <div class="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
              <button
                v-for="section in sections"
                :key="section.path"
                type="button"
                @click="openSection(section)"
                class="group relative overflow-hidden rounded-xl border border-[#E8E5DC] bg-white p-5 text-right shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#D6B65B]/60 hover:shadow-md"
              >
                <div
                  class="absolute -left-7 -top-7 h-20 w-20 rounded-full opacity-50 transition duration-300 group-hover:scale-150"
                  :style="{ backgroundColor: section.background }"
                ></div>

                <div class="relative">
                  <div class="mb-4 flex items-center justify-between">
                    <div
                      class="flex h-11 w-11 items-center justify-center rounded-xl transition duration-300 group-hover:scale-105"
                      :style="{
                        backgroundColor: section.background,
                        color: section.color,
                      }"
                    >
                      <component :is="section.icon" :size="22" />
                    </div>

                    <div
                      class="rounded-lg bg-[#F7F4EA] p-2 text-gray-400 transition group-hover:bg-[#183D30] group-hover:text-white"
                    >
                      <ArrowLeft :size="15" />
                    </div>
                  </div>

                  <h4 class="text-sm font-extrabold text-[#183D30]">
                    {{ section.title }}
                  </h4>

                  <p class="mt-2 min-h-[38px] text-xs leading-6 text-gray-500">
                    {{ section.description }}
                  </p>

                  <div
                    class="mt-4 flex items-center justify-between border-t border-[#F0EEE8] pt-3"
                  >
                    <span class="text-[11px] font-bold" :style="{ color: section.color }">
                      إدارة المحتوى
                    </span>

                    <span class="text-[10px] text-gray-400"> فتح القسم </span>
                  </div>
                </div>
              </button>
            </div>
          </section>

          <!-- Footer -->
          <footer class="mt-8 rounded-xl border border-[#D6B65B]/25 bg-[#EAE5D8] px-5 py-5">
            <div class="flex items-center justify-between gap-4">
              <div>
                <p class="text-[10px] font-semibold text-[#8B7650]">هويتنا، تاريخنا، حكايتنا</p>

                <h4 class="mt-1.5 text-base font-black text-[#183D30]">فلسطين تستحق أن تُروى.</h4>

                <p class="mt-1.5 text-[10px] text-[#817967]">
                  Discover Palestine — Preserving Our Heritage
                </p>
              </div>

              <div
                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#183D30] text-[#D6B65B]"
              >
                <MapPin :size="21" />
              </div>
            </div>
          </footer>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
