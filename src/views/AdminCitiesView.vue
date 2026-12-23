<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import MainNavbar from '../components/layout/MainNavbar.vue'
import MainFooter from '../components/layout/MainFooter.vue'

import {
  fetchAdminCities,
  createCity,
  updateCity as updateCityApi,
  deleteCity as deleteCityApi,
} from '../services/cityService.js'

const router = useRouter()

const cities = ref([])
const isLoading = ref(true)
const isSaving = ref(false)
const deletingId = ref(null)

const isEditing = ref(false)
const editingId = ref(null)

const searchQuery = ref('')
const errorMessage = ref('')
const successMessage = ref('')

const emptyForm = () => ({
  name_ar: '',
  name_en: '',
  slug: '',
  region: '',
  short_description: '',
  description: '',
  image: '',
  map_url: '',
  status: 'published',
  latitude: '',
  longitude: '',
})

const form = ref(emptyForm())

// تحويل بيانات المدينة القادمة من قاعدة البيانات إلى النموذج
function mapCityToForm(city) {
  return {
    name_ar: city.name_ar || '',
    name_en: city.name_en || '',
    slug: city.slug || '',
    region: city.region || '',
    short_description: city.short_description || '',
    description: city.description || '',
    image: city.image || '',
    map_url: city.map_url || '',
    status: city.status || 'draft',
    latitude: city.latitude ?? '',
    longitude: city.longitude ?? '',
  }
}

// جلب المدن من Laravel
async function loadCities() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    cities.value = await fetchAdminCities()
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// البحث في المدن
const filteredCities = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  if (!query) return cities.value

  return cities.value.filter((city) =>
    [city.name_ar, city.name_en, city.region, city.description, city.slug]
      .join(' ')
      .toLowerCase()
      .includes(query),
  )
})

// إعادة النموذج إلى حالته الأصلية
function resetForm() {
  form.value = emptyForm()
  isEditing.value = false
  editingId.value = null
  errorMessage.value = ''
}

// بدء تعديل مدينة
function editCity(city) {
  form.value = mapCityToForm(city)
  editingId.value = city.id
  isEditing.value = true
  errorMessage.value = ''
  successMessage.value = ''

  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  })
}

// تجهيز البيانات للإرسال إلى Laravel
function prepareCityData() {
  return {
    name_ar: form.value.name_ar.trim(),
    name_en: form.value.name_en.trim(),
    slug: form.value.slug.trim(),
    region: form.value.region.trim(),
    short_description: form.value.short_description.trim(),
    description: form.value.description.trim(),
    image: form.value.image.trim(),
    map_url: form.value.map_url.trim(),
    status: form.value.status,
    latitude: form.value.latitude === '' ? null : Number(form.value.latitude),
    longitude: form.value.longitude === '' ? null : Number(form.value.longitude),
  }
}

// التحقق من الحقول قبل الإرسال
function validateForm() {
  const requiredFields = [
    form.value.name_ar,
    form.value.name_en,
    form.value.slug,
    form.value.region,
    form.value.short_description,
    form.value.description,
    form.value.image,
    form.value.map_url,
  ]

  if (requiredFields.some((field) => !String(field).trim())) {
    errorMessage.value = 'يرجى تعبئة جميع الحقول المطلوبة.'
    return false
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(form.value.slug.trim())) {
    errorMessage.value = 'الرابط المختصر يجب أن يحتوي على أحرف إنجليزية وأرقام وشرطات فقط.'
    return false
  }

  if (
    form.value.latitude !== '' &&
    (!Number.isFinite(Number(form.value.latitude)) ||
      Number(form.value.latitude) < -90 ||
      Number(form.value.latitude) > 90)
  ) {
    errorMessage.value = 'خط العرض يجب أن يكون بين -90 و90.'
    return false
  }

  if (
    form.value.longitude !== '' &&
    (!Number.isFinite(Number(form.value.longitude)) ||
      Number(form.value.longitude) < -180 ||
      Number(form.value.longitude) > 180)
  ) {
    errorMessage.value = 'خط الطول يجب أن يكون بين -180 و180.'
    return false
  }

  return true
}

// إضافة مدينة أو حفظ التعديلات
async function saveCity() {
  errorMessage.value = ''
  successMessage.value = ''

  if (!validateForm()) return

  isSaving.value = true

  try {
    const cityData = prepareCityData()

    if (isEditing.value) {
      await updateCityApi(editingId.value, cityData)
      successMessage.value = 'تم تحديث بيانات المدينة بنجاح.'
    } else {
      await createCity(cityData)
      successMessage.value = 'تمت إضافة المدينة بنجاح.'
    }

    resetForm()
    await loadCities()
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}

// حذف مدينة من قاعدة البيانات
async function removeCity(city) {
  const confirmed = window.confirm(`هل أنت متأكد من حذف مدينة ${city.name_ar}؟`)

  if (!confirmed) return

  errorMessage.value = ''
  successMessage.value = ''
  deletingId.value = city.id

  try {
    await deleteCityApi(city.id)

    cities.value = cities.value.filter((item) => item.id !== city.id)

    if (editingId.value === city.id) {
      resetForm()
    }

    successMessage.value = 'تم حذف المدينة بنجاح.'
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    deletingId.value = null
  }
}

onMounted(loadCities)
</script>

<template>
  <div dir="rtl" class="min-h-screen bg-[#F5F3EE]">
    <MainNavbar />

    <main class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <!-- عنوان الصفحة -->
      <div class="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p class="mb-2 text-sm font-semibold text-[#176B45]">لوحة تحكم المدير</p>

          <h1 class="text-3xl font-bold text-gray-900">إدارة المدن الفلسطينية</h1>

          <p class="mt-2 text-gray-500">يمكنك إضافة المدن وتعديل بياناتها وحذفها.</p>
        </div>

        <button
          @click="router.push('/admin')"
          class="rounded-xl border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-100"
        >
          العودة إلى لوحة التحكم
        </button>
      </div>

      <!-- رسائل النظام -->
      <div
        v-if="errorMessage"
        class="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700"
      >
        {{ errorMessage }}
      </div>

      <div
        v-if="successMessage"
        class="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-700"
      >
        {{ successMessage }}
      </div>

      <!-- نموذج الإضافة والتعديل -->
      <section class="mb-10 rounded-2xl bg-white p-6 shadow-sm">
        <h2 class="mb-6 text-xl font-bold text-gray-900">
          {{ isEditing ? 'تعديل بيانات المدينة' : 'إضافة مدينة جديدة' }}
        </h2>

        <form @submit.prevent="saveCity" class="space-y-5">
          <div class="grid gap-5 md:grid-cols-2">
            <!-- الاسم العربي -->
            <div>
              <label class="mb-2 block font-semibold text-gray-700"> اسم المدينة بالعربية * </label>

              <input
                v-model="form.name_ar"
                type="text"
                required
                placeholder="مثال: القدس"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#176B45]"
              />
            </div>

            <!-- الاسم الإنجليزي -->
            <div>
              <label class="mb-2 block font-semibold text-gray-700">
                اسم المدينة بالإنجليزية *
              </label>

              <input
                v-model="form.name_en"
                type="text"
                required
                dir="ltr"
                placeholder="Example: Jerusalem"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 text-left outline-none focus:border-[#176B45]"
              />
            </div>

            <!-- Slug -->
            <div>
              <label class="mb-2 block font-semibold text-gray-700">
                الرابط المختصر (Slug) *
              </label>

              <input
                v-model="form.slug"
                type="text"
                required
                dir="ltr"
                placeholder="jerusalem"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 text-left outline-none focus:border-[#176B45]"
              />
            </div>

            <!-- المنطقة -->
            <div>
              <label class="mb-2 block font-semibold text-gray-700"> المنطقة * </label>

              <input
                v-model="form.region"
                type="text"
                required
                placeholder="مثال: الضفة الغربية"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#176B45]"
              />
            </div>

            <!-- الصورة -->
            <div>
              <label class="mb-2 block font-semibold text-gray-700"> رابط صورة المدينة * </label>

              <input
                v-model="form.image"
                type="url"
                required
                dir="ltr"
                placeholder="https://example.com/image.jpg"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 text-left outline-none focus:border-[#176B45]"
              />
            </div>

            <!-- رابط الخريطة -->
            <div>
              <label class="mb-2 block font-semibold text-gray-700"> رابط الخريطة * </label>

              <input
                v-model="form.map_url"
                type="url"
                required
                dir="ltr"
                placeholder="https://maps.google.com/..."
                class="w-full rounded-xl border border-gray-300 px-4 py-3 text-left outline-none focus:border-[#176B45]"
              />
            </div>

            <!-- الوصف المختصر -->
            <div class="md:col-span-2">
              <label class="mb-2 block font-semibold text-gray-700"> الوصف المختصر * </label>

              <textarea
                v-model="form.short_description"
                rows="2"
                required
                placeholder="نبذة قصيرة تظهر في بطاقة المدينة..."
                class="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#176B45]"
              ></textarea>
            </div>

            <!-- الوصف الكامل -->
            <div class="md:col-span-2">
              <label class="mb-2 block font-semibold text-gray-700"> الوصف الكامل * </label>

              <textarea
                v-model="form.description"
                rows="5"
                required
                placeholder="اكتبي نبذة عن المدينة وتاريخها وتراثها..."
                class="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#176B45]"
              ></textarea>
            </div>

            <!-- خط العرض -->
            <div>
              <label class="mb-2 block font-semibold text-gray-700"> خط العرض (Latitude) </label>

              <input
                v-model="form.latitude"
                type="number"
                step="any"
                min="-90"
                max="90"
                dir="ltr"
                placeholder="31.7683"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 text-left outline-none focus:border-[#176B45]"
              />
            </div>

            <!-- خط الطول -->
            <div>
              <label class="mb-2 block font-semibold text-gray-700"> خط الطول (Longitude) </label>

              <input
                v-model="form.longitude"
                type="number"
                step="any"
                min="-180"
                max="180"
                dir="ltr"
                placeholder="35.2137"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 text-left outline-none focus:border-[#176B45]"
              />
            </div>

            <!-- حالة المدينة -->
            <div>
              <label class="mb-2 block font-semibold text-gray-700"> حالة المدينة * </label>

              <select
                v-model="form.status"
                required
                class="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#176B45]"
              >
                <option value="published">منشورة</option>
                <option value="draft">مسودة</option>
              </select>
            </div>
          </div>

          <!-- أزرار النموذج -->
          <div class="flex flex-wrap gap-3">
            <button
              type="submit"
              :disabled="isSaving"
              class="rounded-xl bg-[#176B45] px-7 py-3 font-bold text-white transition hover:bg-[#105437] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {{ isSaving ? 'جارٍ الحفظ...' : isEditing ? 'حفظ التعديلات' : 'إضافة المدينة' }}
            </button>

            <button
              v-if="isEditing"
              type="button"
              @click="resetForm"
              class="rounded-xl border border-gray-300 px-7 py-3 font-semibold text-gray-700 hover:bg-gray-100"
            >
              إلغاء التعديل
            </button>
          </div>
        </form>
      </section>

      <!-- قائمة المدن -->
      <section class="rounded-2xl bg-white p-6 shadow-sm">
        <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 class="text-xl font-bold text-gray-900">المدن الموجودة</h2>

            <p class="mt-1 text-sm text-gray-500">عدد المدن: {{ cities.length }}</p>
          </div>

          <input
            v-model="searchQuery"
            type="search"
            placeholder="ابحث عن مدينة..."
            class="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#176B45] sm:max-w-xs"
          />
        </div>

        <!-- أثناء التحميل -->
        <div v-if="isLoading" class="py-12 text-center text-gray-500">
          جارٍ تحميل المدن من قاعدة البيانات...
        </div>

        <!-- قائمة المدن -->
        <div v-else-if="filteredCities.length" class="space-y-4">
          <article
            v-for="city in filteredCities"
            :key="city.id"
            class="flex flex-col gap-4 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-center"
          >
            <img
              :src="city.image"
              :alt="city.name_ar"
              class="h-28 w-full rounded-lg object-cover sm:w-40"
            />

            <div class="min-w-0 flex-1">
              <h3 class="text-lg font-bold text-gray-900">
                {{ city.name_ar }}
              </h3>

              <p class="text-sm text-gray-500" dir="ltr">
                {{ city.name_en }}
              </p>

              <p class="mt-1 text-sm text-[#176B45]">
                {{ city.region }}
              </p>

              <p class="mt-2 line-clamp-2 text-sm text-gray-500">
                {{ city.short_description }}
              </p>

              <span
                :class="
                  city.status === 'published'
                    ? 'bg-green-50 text-green-700'
                    : 'bg-amber-50 text-amber-700'
                "
                class="mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold"
              >
                {{ city.status === 'published' ? 'منشورة' : 'مسودة' }}
              </span>
            </div>

            <div class="flex shrink-0 gap-2">
              <button
                @click="editCity(city)"
                class="rounded-lg bg-blue-50 px-4 py-2 font-semibold text-blue-700 hover:bg-blue-100"
              >
                تعديل
              </button>

              <button
                @click="removeCity(city)"
                :disabled="deletingId === city.id"
                class="rounded-lg bg-red-50 px-4 py-2 font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
              >
                {{ deletingId === city.id ? 'جارٍ الحذف...' : 'حذف' }}
              </button>
            </div>
          </article>
        </div>

        <!-- لا توجد نتائج -->
        <p v-else-if="!isLoading" class="py-10 text-center text-gray-500">
          لا توجد مدن تطابق البحث.
        </p>
      </section>
    </main>

    <MainFooter />
  </div>
</template>
