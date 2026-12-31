<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowRight,
  Plus,
  Pencil,
  Trash2,
  Search,
  Save,
  X,
  MapPin,
  RotateCcw,
  MapPinned,
} from 'lucide-vue-next'

import MainNavbar from '../components/layout/MainNavbar.vue'
import MainFooter from '../components/layout/MainFooter.vue'

import {
  fetchAdminCities,
  createCity,
  updateCity as updateCityApi,
  deleteCity as deleteCityApi,
} from '../services/cityService.js'

const router = useRouter()

// البيانات والحالات
const cities = ref([])
const isLoading = ref(true)
const isSaving = ref(false)
const deletingId = ref(null)

const showForm = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const searchQuery = ref('')
const errorMessage = ref('')
const successMessage = ref('')

// النموذج: الحقول العربية فقط، والبيانات المولدة يتولاها Backend
const emptyForm = () => ({
  name_ar: '',
  region: '',
  short_description: '',
  description: '',
  image: '',
  status: 'published',
})

const form = ref(emptyForm())

// الإحصائيات
const totalCities = computed(() => cities.value.length)

const publishedCities = computed(
  () => cities.value.filter((city) => city.status === 'published').length,
)

const draftCities = computed(() => cities.value.filter((city) => city.status === 'draft').length)

// تطبيع بيانات المدينة القادمة من API مع الحفاظ على بقية الحقول
function normalizeCity(city) {
  return {
    ...city,
    id: city.id,
    name_ar: city.name_ar || '',
    name_en: city.name_en || '',
    slug: city.slug || '',
    region: city.region || '',
    region_en: city.region_en || '',
    short_description: city.short_description || '',
    short_description_en: city.short_description_en || '',
    description: city.description || '',
    description_en: city.description_en || '',
    image: city.image || '',
    map_url: city.map_url || '',
    latitude: city.latitude ?? null,
    longitude: city.longitude ?? null,
    status: city.status || 'draft',
  }
}

// تحويل بيانات المدينة إلى حقول النموذج فقط
function mapCityToForm(city) {
  return {
    name_ar: city.name_ar || '',
    region: city.region || '',
    short_description: city.short_description || '',
    description: city.description || '',
    image: city.image || '',
    status: city.status || 'draft',
  }
}

// جلب المدن من Laravel
async function loadCities({ showError = true } = {}) {
  isLoading.value = true

  if (showError) {
    errorMessage.value = ''
  }

  try {
    const result = await fetchAdminCities()

    if (!Array.isArray(result)) {
      throw new Error('استجابة الخادم غير متوقعة أثناء تحميل المدن.')
    }

    cities.value = result.map(normalizeCity)
    return true
  } catch (error) {
    if (showError) {
      errorMessage.value = error.message || 'تعذر تحميل المدن. يرجى المحاولة مرة أخرى.'
    }

    return false
  } finally {
    isLoading.value = false
  }
}

// البحث في بيانات المدن
const filteredCities = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  if (!query) {
    return cities.value
  }

  return cities.value.filter((city) => {
    const searchableFields = [
      city.name_ar,
      city.name_en,
      city.region,
      city.description,
      city.short_description,
      city.slug,
    ]

    return searchableFields.filter(Boolean).join(' ').toLowerCase().includes(query)
  })
})

// فتح نموذج الإضافة
function openCreateForm() {
  resetForm()
  showForm.value = true

  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  })
}

// إعادة النموذج إلى حالته الأصلية
function resetForm() {
  form.value = emptyForm()
  isEditing.value = false
  editingId.value = null
  errorMessage.value = ''
}

// إغلاق النموذج
function closeForm() {
  resetForm()
  showForm.value = false
}

// بدء تعديل مدينة
function editCity(city) {
  form.value = mapCityToForm(city)
  editingId.value = city.id
  isEditing.value = true

  errorMessage.value = ''
  successMessage.value = ''
  showForm.value = true

  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  })
}

// تجهيز البيانات للإرسال إلى Laravel
function prepareCityData() {
  return {
    name_ar: form.value.name_ar.trim(),
    region: form.value.region.trim(),
    short_description: form.value.short_description.trim(),
    description: form.value.description.trim(),
    image: form.value.image.trim(),
    status: form.value.status,
  }
}

// التحقق من البيانات قبل الإرسال
function validateForm() {
  const requiredFields = [
    form.value.name_ar,
    form.value.region,
    form.value.short_description,
    form.value.description,
    form.value.image,
    form.value.status,
  ]

  if (requiredFields.some((field) => !String(field).trim())) {
    errorMessage.value = 'يرجى تعبئة جميع الحقول المطلوبة.'
    return false
  }

  if (!['published', 'draft'].includes(form.value.status)) {
    errorMessage.value = 'يرجى اختيار حالة نشر صحيحة.'
    return false
  }

  try {
    const imageUrl = new URL(form.value.image.trim())

    if (!['http:', 'https:'].includes(imageUrl.protocol)) {
      throw new Error('Invalid image URL')
    }
  } catch {
    errorMessage.value = 'يرجى إدخال رابط صورة صحيح يبدأ بـ https:// أو http://.'
    return false
  }

  return true
}

// إضافة مدينة أو حفظ التعديلات
async function saveCity() {
  errorMessage.value = ''
  successMessage.value = ''

  if (!validateForm()) {
    return
  }

  isSaving.value = true

  try {
    const cityData = prepareCityData()

    if (isEditing.value) {
      await updateCityApi(editingId.value, cityData)
    } else {
      await createCity(cityData)
    }

    const successText = isEditing.value
      ? 'تم تحديث بيانات المدينة بنجاح.'
      : 'تمت إضافة المدينة بنجاح.'

    // إغلاق النموذج بعد نجاح طلب الحفظ
    closeForm()
    successMessage.value = successText

    // تحديث القائمة بشكل منفصل حتى لا نعتبر الحفظ فاشلًا
    const refreshed = await loadCities({ showError: false })

    if (!refreshed) {
      errorMessage.value = 'تم الحفظ بنجاح، لكن تعذر تحديث قائمة المدن. يمكنك إعادة المحاولة.'
    }
  } catch (error) {
    errorMessage.value = error.message || 'حدث خطأ أثناء حفظ بيانات المدينة.'
  } finally {
    isSaving.value = false
  }
}

// حذف مدينة من قاعدة البيانات
async function removeCity(city) {
  const confirmed = window.confirm(`هل أنت متأكد من حذف مدينة ${city.name_ar}؟`)

  if (!confirmed) {
    return
  }

  errorMessage.value = ''
  successMessage.value = ''
  deletingId.value = city.id

  try {
    await deleteCityApi(city.id)

    cities.value = cities.value.filter((item) => item.id !== city.id)

    if (editingId.value === city.id) {
      closeForm()
    }

    successMessage.value = 'تم حذف المدينة بنجاح.'
  } catch (error) {
    errorMessage.value = error.message || 'حدث خطأ أثناء حذف المدينة.'
  } finally {
    deletingId.value = null
  }
}

// العودة إلى لوحة التحكم
function goToDashboard() {
  router.push('/admin')
}

onMounted(() => {
  loadCities()
})
</script>

<template>
  <div dir="rtl" class="min-h-screen bg-[#F5F3EE]">
    <MainNavbar />

    <main class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <!-- رأس الصفحة -->
      <div class="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p class="mb-2 text-sm font-semibold text-[#176B45]">لوحة تحكم المدير</p>

          <h1 class="text-2xl font-bold text-gray-900 sm:text-3xl">إدارة المدن الفلسطينية</h1>

          <p class="mt-2 text-sm text-gray-500">
            إدارة المدن الفلسطينية ومعلوماتها الثقافية والجغرافية.
          </p>
        </div>

        <button
          type="button"
          @click="goToDashboard"
          class="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-100"
        >
          <ArrowRight :size="18" />
          العودة إلى لوحة التحكم
        </button>
      </div>

      <!-- رسائل النجاح والخطأ -->
      <div
        v-if="errorMessage"
        class="mb-5 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700"
      >
        <span>{{ errorMessage }}</span>

        <button
          v-if="!isLoading && !showForm"
          type="button"
          @click="loadCities()"
          class="shrink-0 font-bold underline"
        >
          إعادة المحاولة
        </button>
      </div>

      <div
        v-if="successMessage"
        class="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-700"
      >
        {{ successMessage }}
      </div>

      <!-- بطاقات الإحصائيات -->
      <section class="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <!-- إجمالي المدن -->
        <div class="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500">إجمالي المدن</p>

              <h2 class="mt-3 text-3xl font-bold text-gray-900">
                {{ totalCities }}
              </h2>
            </div>

            <div
              class="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-[#176B45]"
            >
              <MapPin :size="25" />
            </div>
          </div>
        </div>

        <!-- المدن المنشورة -->
        <div class="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500">المدن المنشورة</p>

              <h2 class="mt-3 text-3xl font-bold text-green-700">
                {{ publishedCities }}
              </h2>
            </div>

            <div
              class="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700"
            >
              <MapPinned :size="25" />
            </div>
          </div>
        </div>

        <!-- المسودات -->
        <div class="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500">المدن كمسودات</p>

              <h2 class="mt-3 text-3xl font-bold text-amber-600">
                {{ draftCities }}
              </h2>
            </div>

            <div
              class="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600"
            >
              <Pencil :size="24" />
            </div>
          </div>
        </div>
      </section>

      <!-- نموذج الإضافة والتعديل -->
      <section
        v-if="showForm"
        class="mb-8 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
      >
        <!-- رأس النموذج -->
        <div class="flex items-center justify-between gap-3 bg-[#123D2B] px-6 py-5 text-white">
          <div>
            <h2 class="text-lg font-bold">
              {{ isEditing ? 'تعديل بيانات المدينة' : 'إضافة مدينة جديدة' }}
            </h2>

            <p class="mt-1 text-sm text-green-100">
              أدخل البيانات باللغة العربية، وسيتم توليد البيانات الأخرى تلقائيًا.
            </p>
          </div>

          <button
            type="button"
            @click="closeForm"
            :disabled="isSaving"
            class="rounded-lg p-2 transition hover:bg-white/10 disabled:opacity-50"
            title="إغلاق النموذج"
          >
            <X :size="22" />
          </button>
        </div>

        <!-- محتوى النموذج -->
        <form @submit.prevent="saveCity" class="space-y-6 p-6">
          <div class="grid gap-5 md:grid-cols-2">
            <!-- الاسم العربي -->
            <div>
              <label class="mb-2 block text-sm font-semibold text-gray-700">
                اسم المدينة بالعربية *
              </label>

              <input
                v-model="form.name_ar"
                type="text"
                required
                maxlength="255"
                placeholder="مثال: القدس"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10"
              />
            </div>

            <!-- المنطقة -->
            <div>
              <label class="mb-2 block text-sm font-semibold text-gray-700"> المنطقة * </label>

              <input
                v-model="form.region"
                type="text"
                required
                maxlength="255"
                placeholder="مثال: الضفة الغربية"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10"
              />
            </div>

            <!-- رابط الصورة -->
            <div class="md:col-span-2">
              <label class="mb-2 block text-sm font-semibold text-gray-700">
                رابط صورة المدينة *
              </label>

              <input
                v-model="form.image"
                type="url"
                required
                dir="ltr"
                placeholder="https://example.com/image.jpg"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 text-left outline-none transition focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10"
              />

              <p class="mt-2 text-xs text-gray-400">
                أدخل رابطًا مباشرًا للصورة يبدأ بـ https:// أو http://.
              </p>

              <!-- معاينة الصورة -->
              <div v-if="form.image" class="mt-4">
                <p class="mb-2 text-sm font-medium text-gray-600">معاينة الصورة</p>

                <img
                  :src="form.image"
                  :alt="form.name_ar || 'معاينة صورة المدينة'"
                  class="h-48 w-full rounded-xl border border-gray-200 object-cover sm:w-80"
                  @error="$event.target.style.display = 'none'"
                  @load="$event.target.style.display = 'block'"
                />
              </div>
            </div>

            <!-- الوصف المختصر -->
            <div class="md:col-span-2">
              <label class="mb-2 block text-sm font-semibold text-gray-700">
                الوصف المختصر *
              </label>

              <textarea
                v-model="form.short_description"
                rows="3"
                required
                placeholder="اكتب نبذة قصيرة عن المدينة تظهر في بطاقة المدينة..."
                class="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10"
              ></textarea>
            </div>

            <!-- الوصف الكامل -->
            <div class="md:col-span-2">
              <label class="mb-2 block text-sm font-semibold text-gray-700"> الوصف الكامل * </label>

              <textarea
                v-model="form.description"
                rows="6"
                required
                placeholder="اكتب وصفًا شاملًا عن المدينة وتاريخها وتراثها ومعالمها..."
                class="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10"
              ></textarea>
            </div>

            <!-- حالة النشر -->
            <div>
              <label class="mb-2 block text-sm font-semibold text-gray-700"> حالة النشر * </label>

              <select
                v-model="form.status"
                required
                class="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10"
              >
                <option value="published">منشورة</option>
                <option value="draft">مسودة</option>
              </select>
            </div>
          </div>

          <!-- أزرار النموذج -->
          <div class="flex flex-wrap gap-3 border-t border-gray-100 pt-5">
            <button
              type="submit"
              :disabled="isSaving"
              class="inline-flex items-center justify-center gap-2 rounded-xl bg-[#176B45] px-7 py-3 font-bold text-white transition hover:bg-[#105437] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save :size="18" />

              {{ isSaving ? 'جارٍ الحفظ...' : isEditing ? 'حفظ التعديلات' : 'إضافة المدينة' }}
            </button>

            <button
              type="button"
              @click="closeForm"
              :disabled="isSaving"
              class="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-7 py-3 font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
            >
              <X :size="18" />
              إلغاء
            </button>
          </div>
        </form>
      </section>

      <!-- قائمة المدن -->
      <section class="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <!-- رأس القائمة -->
        <div class="flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h2 class="text-xl font-bold text-gray-900">المدن الموجودة</h2>

            <p class="mt-1 text-sm text-gray-500">إدارة بيانات المدن وحالة نشرها.</p>
          </div>

          <button
            v-if="!showForm"
            type="button"
            @click="openCreateForm"
            :disabled="isLoading"
            class="inline-flex items-center gap-2 rounded-xl bg-[#176B45] px-5 py-3 font-bold text-white transition hover:bg-[#105437] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus :size="19" />
            إضافة مدينة
          </button>
        </div>

        <!-- شريط البحث -->
        <div class="border-t border-gray-100 px-6 py-5">
          <div class="relative w-full sm:max-w-md">
            <Search :size="19" class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              v-model="searchQuery"
              type="search"
              placeholder="ابحث باسم المدينة أو المنطقة..."
              class="w-full rounded-xl border border-gray-300 py-3 pr-11 pl-4 outline-none transition focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10"
            />
          </div>

          <p class="mt-2 text-xs text-gray-400">
            عدد النتائج: {{ filteredCities.length }} من {{ totalCities }} مدينة
          </p>
        </div>

        <!-- حالة التحميل -->
        <div
          v-if="isLoading"
          class="flex flex-col items-center justify-center gap-3 px-6 py-16 text-gray-500"
        >
          <div
            class="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#176B45]"
          ></div>

          <p class="text-sm">جارٍ تحميل المدن من قاعدة البيانات...</p>
        </div>

        <!-- حالة عدم وجود مدن -->
        <div
          v-else-if="cities.length === 0"
          class="flex flex-col items-center justify-center px-6 py-16 text-center"
        >
          <MapPin :size="42" class="mb-3 text-gray-300" />

          <h3 class="text-lg font-bold text-gray-700">لا توجد مدن حتى الآن</h3>

          <p class="mt-2 text-sm text-gray-500">يمكنك البدء بإضافة أول مدينة فلسطينية.</p>

          <button
            type="button"
            @click="openCreateForm"
            class="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#176B45] px-5 py-3 font-semibold text-white hover:bg-[#105437]"
          >
            <Plus :size="18" />
            إضافة مدينة
          </button>
        </div>

        <!-- لا توجد نتائج للبحث -->
        <div
          v-else-if="filteredCities.length === 0"
          class="flex flex-col items-center justify-center px-6 py-16 text-center"
        >
          <Search :size="38" class="mb-3 text-gray-300" />

          <h3 class="font-bold text-gray-700">لا توجد نتائج مطابقة</h3>

          <p class="mt-2 text-sm text-gray-500">جرّب البحث باستخدام اسم آخر أو منطقة مختلفة.</p>

          <button
            type="button"
            @click="searchQuery = ''"
            class="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#176B45] hover:underline"
          >
            <RotateCcw :size="16" />
            مسح البحث
          </button>
        </div>

        <!-- جدول المدن -->
        <div v-else class="overflow-x-auto border-t border-gray-100">
          <table class="w-full min-w-[1050px] text-right">
            <thead class="bg-[#123D2B] text-sm text-white">
              <tr>
                <th class="px-5 py-4 font-semibold">المدينة</th>

                <th class="px-5 py-4 font-semibold">المنطقة</th>

                <th class="px-5 py-4 font-semibold">الموقع الجغرافي</th>

                <th class="px-5 py-4 font-semibold">حالة النشر</th>

                <th class="px-5 py-4 text-center font-semibold">الإجراءات</th>
              </tr>
            </thead>

            <tbody class="divide-y divide-gray-100">
              <tr
                v-for="city in filteredCities"
                :key="city.id"
                class="transition hover:bg-[#F8FAF8]"
              >
                <!-- بيانات المدينة -->
                <td class="px-5 py-4">
                  <div class="flex items-center gap-3">
                    <img
                      v-if="city.image"
                      :src="city.image"
                      :alt="city.name_ar"
                      class="h-14 w-20 shrink-0 rounded-lg border border-gray-100 object-cover"
                    />

                    <div
                      v-else
                      class="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400"
                    >
                      <MapPin :size="23" />
                    </div>

                    <div class="min-w-0">
                      <p class="font-bold text-gray-900">
                        {{ city.name_ar }}
                      </p>

                      <p v-if="city.name_en" class="mt-1 text-xs text-gray-500" dir="ltr">
                        {{ city.name_en }}
                      </p>

                      <p v-if="city.slug" class="mt-1 text-xs text-gray-400" dir="ltr">
                        {{ city.slug }}
                      </p>
                    </div>
                  </div>
                </td>

                <!-- المنطقة -->
                <td class="px-5 py-4">
                  <span class="text-sm font-medium text-gray-700">
                    {{ city.region || 'غير محددة' }}
                  </span>
                </td>

                <!-- الموقع الجغرافي -->
                <td class="px-5 py-4">
                  <a
                    v-if="city.map_url"
                    :href="city.map_url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-2 text-sm font-semibold text-[#176B45] hover:underline"
                  >
                    <MapPin :size="16" />
                    عرض على الخريطة
                  </a>

                  <p
                    v-else-if="city.latitude !== null && city.longitude !== null"
                    class="text-xs text-gray-500"
                    dir="ltr"
                  >
                    {{ city.latitude }}, {{ city.longitude }}
                  </p>

                  <span v-else class="text-xs text-gray-400"> غير متوفر </span>
                </td>

                <!-- حالة النشر -->
                <td class="px-5 py-4">
                  <span
                    :class="
                      city.status === 'published'
                        ? 'bg-green-50 text-green-700'
                        : 'bg-amber-50 text-amber-700'
                    "
                    class="inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold"
                  >
                    {{ city.status === 'published' ? 'منشورة' : 'مسودة' }}
                  </span>
                </td>

                <!-- الإجراءات -->
                <td class="px-5 py-4">
                  <div class="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      @click="editCity(city)"
                      :disabled="deletingId === city.id || isSaving"
                      title="تعديل المدينة"
                      class="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700 transition hover:bg-blue-100 disabled:opacity-40"
                    >
                      <Pencil :size="17" />
                    </button>

                    <button
                      type="button"
                      @click="removeCity(city)"
                      :disabled="deletingId === city.id || isSaving"
                      title="حذف المدينة"
                      class="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span
                        v-if="deletingId === city.id"
                        class="h-4 w-4 animate-spin rounded-full border-2 border-red-300 border-t-red-700"
                      ></span>

                      <Trash2 v-else :size="17" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- تذييل الجدول -->
        <div v-if="!isLoading && filteredCities.length" class="border-t border-gray-100 px-6 py-4">
          <p class="text-xs text-gray-500">يتم عرض {{ filteredCities.length }} مدينة.</p>
        </div>
      </section>
    </main>

    <MainFooter />
  </div>
</template>
