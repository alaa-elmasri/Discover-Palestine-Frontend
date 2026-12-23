<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowRight,
  Users,
  Eye,
  Activity,
  UserRoundCheck,
  RefreshCw,
  MapPin,
  Landmark,
  BarChart3,
  AlertCircle,
} from 'lucide-vue-next'
import { fetchAnalytics } from '../services/analyticsService'

const router = useRouter()

const period = ref(30)
const analytics = ref(null)
const isLoading = ref(false)
const errorMessage = ref('')

const periods = [
  { label: 'آخر 7 أيام', value: 7 },
  { label: 'آخر 30 يومًا', value: 30 },
  { label: 'آخر 90 يومًا', value: 90 },
  { label: 'آخر سنة', value: 365 },
]

const summaryCards = computed(() => {
  const summary = analytics.value?.summary

  if (!summary) return []

  return [
    {
      title: 'الزوار الفريدون',
      value: summary.unique_visitors,
      description: 'عدد الزوار المختلفين',
      icon: Users,
      color: 'text-blue-600',
      background: 'bg-blue-50',
    },
    {
      title: 'عدد الزيارات',
      value: summary.visits,
      description: 'جلسات التصفح المسجلة',
      icon: Activity,
      color: 'text-purple-600',
      background: 'bg-purple-50',
    },
    {
      title: 'مشاهدات الصفحات',
      value: summary.page_views,
      description: 'إجمالي مشاهدات المحتوى',
      icon: Eye,
      color: 'text-emerald-600',
      background: 'bg-emerald-50',
    },
    {
      title: 'المستخدمون المسجلون',
      value: summary.registered_users,
      description: 'إجمالي الحسابات المسجلة',
      icon: UserRoundCheck,
      color: 'text-amber-600',
      background: 'bg-amber-50',
    },
  ]
})

const maxSectionViews = computed(() => {
  const views = analytics.value?.section_views || []
  return Math.max(...views.map((item) => item.views), 1)
})

const hasSectionViews = computed(() => {
  return (analytics.value?.section_views || []).length > 0
})

function formatNumber(value) {
  return new Intl.NumberFormat('ar').format(Number(value) || 0)
}

function barWidth(value, maximum) {
  return `${Math.max((Number(value) / maximum) * 100, 2)}%`
}

async function loadAnalytics() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    analytics.value = await fetchAnalytics(period.value)
  } catch (error) {
    errorMessage.value = error.message || 'حدث خطأ أثناء تحميل الإحصائيات.'
  } finally {
    isLoading.value = false
  }
}

watch(period, () => {
  loadAnalytics()
})

onMounted(() => {
  loadAnalytics()
})
</script>

<template>
  <div class="min-h-screen bg-[#F8F7F2]" dir="rtl">
    <header class="border-b border-gray-200 bg-white px-5 py-5 md:px-10">
      <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            @click="router.push('/admin')"
            class="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-[#176B45]"
          >
            <ArrowRight :size="17" />
            العودة إلى لوحة التحكم
          </button>

          <h1 class="text-2xl font-extrabold text-[#123D2B]">إحصائيات الموقع</h1>

          <p class="mt-2 text-sm text-gray-500">
            متابعة أداء موقع اكتشف فلسطين وتحليل زيارات المحتوى.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <select
            v-model.number="period"
            :disabled="isLoading"
            class="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 outline-none focus:border-[#176B45]"
          >
            <option v-for="item in periods" :key="item.value" :value="item.value">
              {{ item.label }}
            </option>
          </select>

          <button
            type="button"
            @click="loadAnalytics"
            :disabled="isLoading"
            class="flex items-center gap-2 rounded-xl bg-[#176B45] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#105437] disabled:opacity-60"
          >
            <RefreshCw :size="17" :class="{ 'animate-spin': isLoading }" />
            تحديث
          </button>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-7xl px-5 py-8 md:px-10">
      <div
        v-if="errorMessage"
        class="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700"
      >
        <AlertCircle :size="22" class="mt-0.5 shrink-0" />

        <div>
          <p class="font-bold">تعذر تحميل الإحصائيات</p>
          <p class="mt-1 text-sm leading-6">{{ errorMessage }}</p>

          <button type="button" @click="loadAnalytics" class="mt-3 text-sm font-bold underline">
            إعادة المحاولة
          </button>
        </div>
      </div>

      <div v-if="isLoading && !analytics" class="rounded-2xl bg-white p-12 text-center shadow-sm">
        <RefreshCw :size="30" class="mx-auto animate-spin text-[#176B45]" />
        <p class="mt-4 text-sm font-semibold text-gray-500">جارٍ تحميل الإحصائيات...</p>
      </div>

      <template v-else-if="analytics">
        <section class="mb-8">
          <div class="mb-5">
            <h2 class="text-lg font-extrabold text-[#123D2B]">نظرة عامة</h2>

            <p class="mt-1 text-sm text-gray-500">ملخص أداء الموقع خلال الفترة المحددة.</p>
          </div>

          <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <article
              v-for="card in summaryCards"
              :key="card.title"
              class="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-semibold text-gray-500">
                    {{ card.title }}
                  </p>

                  <p class="mt-3 text-3xl font-extrabold text-[#123D2B]">
                    {{ formatNumber(card.value) }}
                  </p>
                </div>

                <div
                  class="flex h-12 w-12 items-center justify-center rounded-xl"
                  :class="card.background"
                >
                  <component :is="card.icon" :size="24" :class="card.color" />
                </div>
              </div>

              <p class="mt-4 text-xs text-gray-400">
                {{ card.description }}
              </p>
            </article>
          </div>
        </section>

        <section class="mb-8 grid gap-6 xl:grid-cols-2">
          <article class="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div class="mb-6 flex items-center gap-3">
              <div class="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                <BarChart3 :size="22" />
              </div>

              <div>
                <h2 class="font-extrabold text-[#123D2B]">مشاهدات أقسام الموقع</h2>
                <p class="mt-1 text-xs text-gray-500">توزيع المشاهدات حسب نوع المحتوى.</p>
              </div>
            </div>

            <div v-if="hasSectionViews" class="space-y-6">
              <div v-for="section in analytics.section_views" :key="section.type">
                <div class="mb-2 flex items-center justify-between gap-3">
                  <span class="text-sm font-semibold text-gray-700">
                    {{ section.name }}
                  </span>

                  <span class="text-sm font-bold text-[#123D2B]">
                    {{ formatNumber(section.views) }}
                  </span>
                </div>

                <div class="h-3 overflow-hidden rounded-full bg-gray-100">
                  <div
                    class="h-full rounded-full bg-[#176B45] transition-all duration-500"
                    :style="{ width: barWidth(section.views, maxSectionViews) }"
                  ></div>
                </div>
              </div>
            </div>

            <div v-else class="py-12 text-center text-sm text-gray-400">
              لا توجد مشاهدات مسجلة خلال هذه الفترة.
            </div>
          </article>

          <article class="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div class="mb-6 flex items-center gap-3">
              <div class="rounded-xl bg-blue-50 p-3 text-blue-700">
                <Activity :size="22" />
              </div>

              <div>
                <h2 class="font-extrabold text-[#123D2B]">توزيع المشاهدات</h2>
                <p class="mt-1 text-xs text-gray-500">مقارنة مشاهدات الأقسام المختلفة.</p>
              </div>
            </div>

            <div
              v-if="hasSectionViews"
              class="flex min-h-64 items-end justify-around gap-3 border-b border-gray-100 px-2 pt-8"
            >
              <div
                v-for="section in analytics.section_views"
                :key="section.type"
                class="flex min-w-0 flex-1 flex-col items-center justify-end"
              >
                <span class="mb-2 text-xs font-bold text-gray-600">
                  {{ formatNumber(section.views) }}
                </span>

                <div
                  class="w-full max-w-14 rounded-t-lg bg-[#176B45] transition-all duration-500"
                  :style="{
                    height: `${Math.max((section.views / maxSectionViews) * 170, 5)}px`,
                  }"
                ></div>

                <span
                  class="mt-3 max-w-full text-center text-[10px] font-semibold leading-5 text-gray-500"
                >
                  {{ section.name }}
                </span>
              </div>
            </div>

            <div v-else class="py-12 text-center text-sm text-gray-400">
              لا توجد بيانات كافية لعرض الرسم البياني.
            </div>
          </article>
        </section>

        <section class="grid gap-6 xl:grid-cols-2">
          <article class="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div class="flex items-center gap-3 border-b border-gray-100 p-6">
              <div class="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                <MapPin :size="22" />
              </div>

              <div>
                <h2 class="font-extrabold text-[#123D2B]">أكثر المدن مشاهدة</h2>
                <p class="mt-1 text-xs text-gray-500">أفضل 10 مدن حسب عدد المشاهدات.</p>
              </div>
            </div>

            <div v-if="analytics.top_cities?.length" class="divide-y divide-gray-100">
              <div
                v-for="(city, index) in analytics.top_cities"
                :key="city.id"
                class="flex items-center justify-between gap-4 px-6 py-4"
              >
                <div class="flex min-w-0 items-center gap-3">
                  <span
                    class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs font-extrabold text-gray-600"
                  >
                    {{ index + 1 }}
                  </span>

                  <span class="truncate text-sm font-bold text-gray-700">
                    {{ city.name_ar || city.name_en }}
                  </span>
                </div>

                <span class="shrink-0 text-sm font-extrabold text-[#176B45]">
                  {{ formatNumber(city.views) }}
                </span>
              </div>
            </div>

            <div v-else class="p-10 text-center text-sm text-gray-400">
              لا توجد مشاهدات للمدن خلال هذه الفترة.
            </div>
          </article>

          <article class="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div class="flex items-center gap-3 border-b border-gray-100 p-6">
              <div class="rounded-xl bg-amber-50 p-3 text-amber-700">
                <Landmark :size="22" />
              </div>

              <div>
                <h2 class="font-extrabold text-[#123D2B]">أكثر المعالم مشاهدة</h2>
                <p class="mt-1 text-xs text-gray-500">أفضل 10 معالم حسب عدد المشاهدات.</p>
              </div>
            </div>

            <div v-if="analytics.top_landmarks?.length" class="divide-y divide-gray-100">
              <div
                v-for="(landmark, index) in analytics.top_landmarks"
                :key="landmark.id"
                class="flex items-center justify-between gap-4 px-6 py-4"
              >
                <div class="flex min-w-0 items-center gap-3">
                  <span
                    class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs font-extrabold text-gray-600"
                  >
                    {{ index + 1 }}
                  </span>

                  <span class="truncate text-sm font-bold text-gray-700">
                    {{ landmark.title_ar || landmark.title_en }}
                  </span>
                </div>

                <span class="shrink-0 text-sm font-extrabold text-[#176B45]">
                  {{ formatNumber(landmark.views) }}
                </span>
              </div>
            </div>

            <div v-else class="p-10 text-center text-sm text-gray-400">
              لا توجد مشاهدات للمعالم خلال هذه الفترة.
            </div>
          </article>
        </section>
      </template>
    </main>
  </div>
</template>
