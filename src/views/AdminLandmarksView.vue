<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import MainNavbar from '../components/layout/MainNavbar.vue'
import MainFooter from '../components/layout/MainFooter.vue'
import { landmarks as localLandmarks } from '../data/landmarks.js'
import { API_BASE_URL } from '../services/apiConfig.js'
import { getToken } from '../utils/auth.js'

const router = useRouter()
const API_URL = API_BASE_URL

const landmarks = ref([])
const isLoading = ref(false)
const isSaving = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const searchQuery = ref('')
const errorMessage = ref('')
const successMessage = ref('')

const slugManuallyEdited = ref(false)

const emptyForm = () => ({
  name: '',
  nameEn: '',
  slug: '',
  cityName: '',
  category: '',
  shortDescription: '',
  shortDescriptionEn: '',
  description: '',
  descriptionEn: '',
  image: '',
  imageCredit: '',
  imageLicense: '',
  imageSource: '',
  latitude: '',
  longitude: '',
  featured: false,
  status: 'published',
})

const form = ref(emptyForm())

const filteredLandmarks = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  if (!query) return landmarks.value

  return landmarks.value.filter((landmark) =>
    [
      landmark.name,
      landmark.nameEn,
      landmark.city,
      landmark.category,
      landmark.shortDescription,
      landmark.shortDescriptionEn,
      landmark.description,
      landmark.descriptionEn,
      landmark.slug,
      landmark.status,
    ]
      .join(' ')
      .toLowerCase()
      .includes(query),
  )
})

function getErrorMessage(error, fallback) {
  if (error?.errors) {
    const firstError = Object.values(error.errors).flat()[0]
    if (firstError) return firstError
  }

  return error?.message || fallback
}

// قراءة رمز المصادقة وإرسال الطلب إلى Laravel.
async function apiRequest(url, options = {}) {
  const token = getToken()

  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const result = await response.json().catch(() => ({}))

  if (!response.ok) {
    if (response.status === 401) {
      throw {
        message: 'انتهت جلسة الدخول. يرجى تسجيل الدخول مرة أخرى.',
      }
    }

    if (response.status === 403) {
      throw {
        message: 'ليس لديك صلاحية لتنفيذ هذه العملية.',
      }
    }

    throw result
  }

  return result
}

/*
|--------------------------------------------------------------------------
| English Name and Slug Generation
|--------------------------------------------------------------------------
*/

function generateSlugFromEnglish(value) {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function generateEnglishNameFromSlug(value) {
  return value
    .trim()
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function handleEnglishNameInput() {
  if (!slugManuallyEdited.value) {
    form.value.slug = generateSlugFromEnglish(form.value.nameEn)
  }
}

function handleSlugInput() {
  slugManuallyEdited.value = true
}

function generateEnglishName() {
  form.value.nameEn = generateEnglishNameFromSlug(form.value.slug)
  slugManuallyEdited.value = true
}

function enableAutomaticSlug() {
  slugManuallyEdited.value = false
  form.value.slug = generateSlugFromEnglish(form.value.nameEn)
}

/*
|--------------------------------------------------------------------------
| Local Landmark Fallback
|--------------------------------------------------------------------------
*/

// قراءة extra_data سواء وصل ككائن أو كنص JSON.
function getExtraData(value) {
  if (!value) return {}

  if (typeof value === 'object' && !Array.isArray(value)) {
    return value
  }

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)

      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
    } catch {
      return {}
    }
  }

  return {}
}

// البحث عن بيانات المعلم المحلية باستخدام الرابط المختصر.
function getLocalLandmark(slug) {
  if (!slug) return null

  return localLandmarks.find((landmark) => landmark.slug === slug) || null
}

// تحويل بيانات Laravel إلى الشكل المستخدم في الواجهة.
// بيانات قاعدة البيانات لها الأولوية، والبيانات المحلية تستخدم عند غيابها.
function normalizeLandmark(item) {
  const extraData = getExtraData(item.extra_data)
  const local = getLocalLandmark(item.slug)

  return {
    id: item.id,

    name: item.title_ar || local?.name || '',
    nameEn: item.title_en || local?.nameEn || '',

    slug: item.slug || '',

    cityName: extraData.city_name || item.city?.name_ar || local?.city || '',

    city: extraData.city_name || item.city?.name_ar || local?.city || '',

    category: extraData.category || local?.category || '',

    shortDescription: item.short_description || local?.description || '',

    shortDescriptionEn:
      extraData.short_description_en ||
      item.short_description_en ||
      local?.shortDescriptionEn ||
      '',

    description: item.description || local?.fullDescription || '',

    descriptionEn: extraData.description_en || item.description_en || local?.descriptionEn || '',

    image: item.image || local?.image || '',

    imageCredit: extraData.imageCredit || local?.imageCredit || '',

    imageLicense: extraData.imageLicense || local?.imageLicense || '',

    imageSource: extraData.imageSource || local?.imageSource || '',

    latitude: extraData.latitude ?? '',
    longitude: extraData.longitude ?? '',

    featured:
      extraData.featured !== undefined ? Boolean(extraData.featured) : Boolean(local?.featured),

    status: item.status || 'published',
  }
}

/*
|--------------------------------------------------------------------------
| Load Landmarks
|--------------------------------------------------------------------------
*/

async function loadLandmarks() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const result = await apiRequest('/admin/landmarks')
    landmarks.value = (result.data || []).map(normalizeLandmark)
  } catch (error) {
    errorMessage.value = getErrorMessage(
      error,
      'تعذر تحميل المعالم التاريخية. تأكدي من تشغيل خادم Laravel.',
    )
  } finally {
    isLoading.value = false
  }
}

async function loadPageData() {
  await loadLandmarks()
}

/*
|--------------------------------------------------------------------------
| Form Management
|--------------------------------------------------------------------------
*/

function resetForm() {
  form.value = emptyForm()
  isEditing.value = false
  editingId.value = null
  slugManuallyEdited.value = false
  errorMessage.value = ''
}

function editLandmark(landmark) {
  form.value = {
    name: landmark.name,
    nameEn: landmark.nameEn,
    slug: landmark.slug,
    cityName: landmark.cityName,
    category: landmark.category,
    shortDescription: landmark.shortDescription,
    shortDescriptionEn: landmark.shortDescriptionEn,
    description: landmark.description,
    descriptionEn: landmark.descriptionEn,
    image: landmark.image,
    imageCredit: landmark.imageCredit,
    imageLicense: landmark.imageLicense,
    imageSource: landmark.imageSource,
    latitude: landmark.latitude,
    longitude: landmark.longitude,
    featured: landmark.featured,
    status: landmark.status,
  }

  slugManuallyEdited.value = true
  editingId.value = landmark.id
  isEditing.value = true
  errorMessage.value = ''
  successMessage.value = ''

  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  })
}

/*
|--------------------------------------------------------------------------
| Save Landmark
|--------------------------------------------------------------------------
*/

async function saveLandmark() {
  errorMessage.value = ''
  successMessage.value = ''

  const latitudeValue = form.value.latitude
  const longitudeValue = form.value.longitude

  const landmarkData = {
    name: form.value.name.trim(),
    name_en: form.value.nameEn.trim(),
    slug: form.value.slug.trim(),
    city_name: form.value.cityName.trim() || null,
    category: form.value.category.trim(),

    shortDescription: form.value.shortDescription.trim(),
    shortDescriptionEn: form.value.shortDescriptionEn.trim(),

    description: form.value.description.trim(),
    description_en: form.value.descriptionEn.trim(),

    image: form.value.image.trim(),
    imageCredit: form.value.imageCredit.trim(),
    imageLicense: form.value.imageLicense.trim(),
    imageSource: form.value.imageSource.trim(),

    latitude: latitudeValue === '' ? null : Number(latitudeValue),
    longitude: longitudeValue === '' ? null : Number(longitudeValue),
    featured: form.value.featured,
    status: form.value.status,
  }

  if (
    !landmarkData.name ||
    !landmarkData.slug ||
    !landmarkData.name_en ||
    !landmarkData.category ||
    !landmarkData.description ||
    !landmarkData.image
  ) {
    errorMessage.value = 'يرجى تعبئة جميع الحقول المطلوبة.'
    return
  }

  // الوصف الإنجليزي مطلوب عند الإضافة فقط، وليس عند التعديل.
  if (!isEditing.value && !landmarkData.description_en) {
    errorMessage.value = 'الوصف الكامل بالإنجليزية مطلوب عند إضافة معلم جديد.'
    return
  }

  if (!/^[a-zA-Z0-9-]+$/.test(landmarkData.slug)) {
    errorMessage.value = 'الرابط المختصر يجب أن يحتوي على أحرف إنجليزية وأرقام وشرطات فقط.'
    return
  }

  if ((latitudeValue === '') !== (longitudeValue === '')) {
    errorMessage.value = 'يرجى إدخال خط العرض وخط الطول معًا.'
    return
  }

  if (latitudeValue !== '') {
    if (
      !Number.isFinite(landmarkData.latitude) ||
      landmarkData.latitude < -90 ||
      landmarkData.latitude > 90
    ) {
      errorMessage.value = 'خط العرض يجب أن يكون رقمًا بين -90 و90.'
      return
    }

    if (
      !Number.isFinite(landmarkData.longitude) ||
      landmarkData.longitude < -180 ||
      landmarkData.longitude > 180
    ) {
      errorMessage.value = 'خط الطول يجب أن يكون رقمًا بين -180 و180.'
      return
    }
  }

  if (!['draft', 'published'].includes(landmarkData.status)) {
    errorMessage.value = 'يرجى اختيار حالة صحيحة للمعلم.'
    return
  }

  const duplicateSlug = landmarks.value.some(
    (landmark) =>
      landmark.slug.toLowerCase() === landmarkData.slug.toLowerCase() &&
      landmark.id !== editingId.value,
  )

  if (duplicateSlug) {
    errorMessage.value = 'هذا الرابط المختصر مستخدم لمعْلم آخر.'
    return
  }

  const wasEditing = isEditing.value
  isSaving.value = true

  try {
    if (wasEditing) {
      await apiRequest(`/landmarks/${editingId.value}`, {
        method: 'PUT',
        body: JSON.stringify(landmarkData),
      })
    } else {
      await apiRequest('/landmarks', {
        method: 'POST',
        body: JSON.stringify(landmarkData),
      })
    }

    resetForm()
    await loadLandmarks()

    successMessage.value = wasEditing ? 'تم تعديل المعلم بنجاح.' : 'تمت إضافة المعلم بنجاح.'
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'حدث خطأ أثناء حفظ بيانات المعلم.')
  } finally {
    isSaving.value = false
  }
}

/*
|--------------------------------------------------------------------------
| Delete Landmark
|--------------------------------------------------------------------------
*/

async function removeLandmark(landmark) {
  const confirmed = window.confirm(`هل أنت متأكد من حذف ${landmark.name}؟`)

  if (!confirmed) return

  errorMessage.value = ''
  successMessage.value = ''

  try {
    await apiRequest(`/landmarks/${landmark.id}`, {
      method: 'DELETE',
    })

    landmarks.value = landmarks.value.filter((item) => item.id !== landmark.id)

    if (editingId.value === landmark.id) {
      resetForm()
    }

    successMessage.value = 'تم حذف المعلم بنجاح.'
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'تعذر حذف المعلم.')
  }
}

onMounted(loadPageData)
</script>

<template>
  <div dir="rtl" class="min-h-screen bg-[#F5F3EE]">
    <MainNavbar />

    <main class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <!-- عنوان الصفحة -->
      <div class="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p class="mb-2 text-sm font-semibold text-[#176B45]">لوحة تحكم المدير</p>

          <h1 class="text-3xl font-bold text-gray-900">إدارة المعالم التاريخية</h1>

          <p class="mt-2 text-gray-500">إضافة المعالم وتعديل بياناتها وصورها ومواقعها وحذفها.</p>
        </div>

        <button
          type="button"
          @click="router.push('/admin')"
          class="rounded-xl border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-100"
        >
          العودة إلى لوحة التحكم
        </button>
      </div>

      <!-- رسائل الحالة -->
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

      <!-- نموذج إضافة وتعديل المعالم -->
      <section class="mb-10 rounded-2xl bg-white p-6 shadow-sm">
        <h2 class="mb-6 text-xl font-bold text-gray-900">
          {{ isEditing ? 'تعديل بيانات المعلم' : 'إضافة معلم جديد' }}
        </h2>

        <form @submit.prevent="saveLandmark" class="space-y-5">
          <div class="grid gap-5 md:grid-cols-2">
            <!-- الاسم العربي -->
            <div>
              <label class="mb-2 block font-semibold text-gray-700">اسم المعلم بالعربية *</label>

              <input
                v-model="form.name"
                type="text"
                required
                maxlength="200"
                placeholder="مثال: المسجد الأقصى"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#176B45]"
              />
            </div>

            <!-- الاسم الإنجليزي -->
            <div>
              <label class="mb-2 block font-semibold text-gray-700">
                اسم المعلم بالإنجليزية *
              </label>

              <input
                v-model="form.nameEn"
                @input="handleEnglishNameInput"
                type="text"
                required
                maxlength="200"
                dir="ltr"
                placeholder="Example: Al-Aqsa Mosque"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 text-left outline-none focus:border-[#176B45]"
              />

              <p class="mt-1 text-xs text-gray-500">
                يُستخدم الاسم الإنجليزي لتوليد الرابط المختصر تلقائيًا.
              </p>
            </div>

            <!-- الرابط المختصر -->
            <div class="md:col-span-2">
              <label class="mb-2 block font-semibold text-gray-700">
                الرابط المختصر (Slug) *
              </label>

              <input
                v-model="form.slug"
                @input="handleSlugInput"
                type="text"
                required
                maxlength="200"
                dir="ltr"
                placeholder="al-aqsa-mosque"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 text-left outline-none focus:border-[#176B45]"
              />

              <div class="mt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  @click="generateEnglishName"
                  class="text-sm font-semibold text-[#176B45] hover:underline"
                >
                  توليد الاسم الإنجليزي من الرابط
                </button>

                <button
                  type="button"
                  @click="enableAutomaticSlug"
                  class="text-sm font-semibold text-blue-600 hover:underline"
                >
                  تفعيل التوليد التلقائي للرابط
                </button>
              </div>
            </div>

            <!-- المدينة الاختيارية -->
            <div>
              <label class="mb-2 block font-semibold text-gray-700">
                المدينة
                <span class="text-xs font-normal text-gray-400">(اختياري)</span>
              </label>

              <input
                v-model="form.cityName"
                type="text"
                maxlength="255"
                placeholder="اكتبي اسم المدينة إن وجد"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#176B45]"
              />

              <p class="mt-1 text-xs text-gray-500">يمكن إضافة المعلم دون ربطه بمدينة.</p>
            </div>

            <!-- التصنيف -->
            <div>
              <label class="mb-2 block font-semibold text-gray-700">تصنيف المعلم *</label>

              <input
                v-model="form.category"
                type="text"
                required
                placeholder="مثال: معلم ديني وتاريخي"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#176B45]"
              />
            </div>

            <!-- حالة المعلم -->
            <div class="md:col-span-2">
              <label class="mb-2 block font-semibold text-gray-700">حالة المعلم *</label>

              <select
                v-model="form.status"
                required
                class="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#176B45]"
              >
                <option value="published">منشور - يظهر للزوار</option>
                <option value="draft">مسودة - يظهر في لوحة الإدارة فقط</option>
              </select>

              <p class="mt-1 text-xs text-gray-500">
                المعلم المنشور يظهر في الموقع، أما المسودة فلا تظهر للزوار حتى يتم نشرها.
              </p>
            </div>

            <!-- الصورة -->
            <div class="md:col-span-2">
              <label class="mb-2 block font-semibold text-gray-700">رابط الصورة *</label>

              <input
                v-model="form.image"
                type="url"
                dir="ltr"
                required
                placeholder="https://example.com/image.jpg"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 text-left outline-none focus:border-[#176B45]"
              />
            </div>

            <!-- صاحب الصورة -->
            <div>
              <label class="mb-2 block font-semibold text-gray-700">صاحب الصورة</label>

              <input
                v-model="form.imageCredit"
                type="text"
                placeholder="اسم المصور"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#176B45]"
              />
            </div>

            <!-- ترخيص الصورة -->
            <div>
              <label class="mb-2 block font-semibold text-gray-700">ترخيص الصورة</label>

              <input
                v-model="form.imageLicense"
                type="text"
                placeholder="مثال: CC BY-SA 4.0"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#176B45]"
              />
            </div>

            <!-- مصدر الصورة -->
            <div class="md:col-span-2">
              <label class="mb-2 block font-semibold text-gray-700">مصدر الصورة</label>

              <input
                v-model="form.imageSource"
                type="url"
                dir="ltr"
                placeholder="رابط صفحة الصورة الأصلية"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 text-left outline-none focus:border-[#176B45]"
              />
            </div>

            <!-- الموقع الجغرافي -->
            <div class="md:col-span-2 rounded-2xl border border-[#E5E9DF] bg-[#F8F7F2] p-5">
              <div class="mb-4">
                <h3 class="font-bold text-[#174B35]">الموقع الجغرافي للمعلم</h3>

                <p class="mt-1 text-sm text-gray-500">
                  أدخلي الإحداثيات الدقيقة ليظهر المعلم على الخريطة.
                </p>
              </div>

              <div class="grid gap-5 md:grid-cols-2">
                <div>
                  <label class="mb-2 block font-semibold text-gray-700">
                    خط العرض (Latitude)
                  </label>

                  <input
                    v-model="form.latitude"
                    type="number"
                    step="any"
                    min="-90"
                    max="90"
                    placeholder="مثال: 31.7780"
                    dir="ltr"
                    class="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-left outline-none focus:border-[#176B45]"
                  />
                </div>

                <div>
                  <label class="mb-2 block font-semibold text-gray-700">
                    خط الطول (Longitude)
                  </label>

                  <input
                    v-model="form.longitude"
                    type="number"
                    step="any"
                    min="-180"
                    max="180"
                    placeholder="مثال: 35.2354"
                    dir="ltr"
                    class="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-left outline-none focus:border-[#176B45]"
                  />
                </div>
              </div>

              <p class="mt-3 text-xs leading-6 text-gray-500">
                أدخلي الإحداثيين معًا. يمكن تركهما فارغين مؤقتًا، لكن لن تظهر علامة الموقع على
                الخريطة دون إحداثيات.
              </p>
            </div>

            <!-- النبذة العربية -->
            <div class="md:col-span-2">
              <label class="mb-2 block font-semibold text-gray-700">النبذة المختصرة بالعربية</label>

              <textarea
                v-model="form.shortDescription"
                rows="2"
                placeholder="الترجمة العربية للنبذة المختصرة..."
                class="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#176B45]"
              ></textarea>

              <p class="mt-1 text-xs text-gray-500">
                تظهر هذه النبذة في بطاقة المعلم خارج صفحة التفاصيل.
              </p>
            </div>

            <!-- النبذة الإنجليزية -->
            <div class="md:col-span-2">
              <label class="mb-2 block font-semibold text-gray-700">
                النبذة المختصرة بالإنجليزية
              </label>

              <textarea
                v-model="form.shortDescriptionEn"
                rows="3"
                dir="ltr"
                placeholder="Enter the approved English short description..."
                class="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 text-left outline-none focus:border-[#176B45]"
              ></textarea>

              <p class="mt-1 text-xs text-gray-500">
                أدخلي النص الإنجليزي المعتمد؛ سيُستخدم مصدرًا للترجمة العربية عند الحفظ.
              </p>
            </div>

            <!-- الوصف العربي -->
            <div class="md:col-span-2">
              <label class="mb-2 block font-semibold text-gray-700">
                الوصف الكامل بالعربية *
              </label>

              <textarea
                v-model="form.description"
                rows="5"
                required
                placeholder="الترجمة العربية للوصف الكامل..."
                class="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#176B45]"
              ></textarea>

              <p class="mt-1 text-xs text-gray-500">يظهر هذا الوصف داخل صفحة تفاصيل المعلم.</p>
            </div>

            <!-- الوصف الإنجليزي -->
            <div class="md:col-span-2">
              <label class="mb-2 block font-semibold text-gray-700">
                الوصف الكامل بالإنجليزية
                <span v-if="!isEditing">*</span>
                <span v-else class="text-xs font-normal text-gray-400">
                  (اختياري عند التعديل)
                </span>
              </label>

              <textarea
                v-model="form.descriptionEn"
                rows="8"
                :required="!isEditing"
                dir="ltr"
                placeholder="Enter the complete approved English description..."
                class="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 text-left outline-none focus:border-[#176B45]"
              ></textarea>

              <p class="mt-1 text-xs text-gray-500">
                هذا هو النص الإنجليزي المعتمد. عند الإضافة يكون مطلوبًا، وعند تعديل معلم موجود يمكن
                تركه فارغًا دون حذف الترجمة الإنجليزية السابقة.
              </p>
            </div>
          </div>

          <!-- المعالم المميزة -->
          <label class="flex cursor-pointer items-center gap-3 text-gray-700">
            <input v-model="form.featured" type="checkbox" class="h-5 w-5 accent-[#176B45]" />
            عرض المعلم ضمن المعالم المميزة
          </label>

          <!-- الأزرار -->
          <div class="flex flex-wrap gap-3">
            <button
              type="submit"
              :disabled="isSaving"
              class="rounded-xl bg-[#176B45] px-7 py-3 font-bold text-white transition hover:bg-[#105437] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {{ isSaving ? 'جارٍ الحفظ...' : isEditing ? 'حفظ التعديلات' : 'إضافة المعلم' }}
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

      <!-- قائمة المعالم -->
      <section class="rounded-2xl bg-white p-6 shadow-sm">
        <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 class="text-xl font-bold text-gray-900">المعالم الموجودة</h2>
            <p class="mt-1 text-sm text-gray-500">عدد المعالم: {{ landmarks.length }}</p>
          </div>

          <input
            v-model="searchQuery"
            type="search"
            placeholder="ابحث عن معلم..."
            class="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#176B45] sm:max-w-xs"
          />
        </div>

        <div v-if="isLoading" class="py-10 text-center text-gray-500">
          جارٍ تحميل المعالم من قاعدة البيانات...
        </div>

        <div v-else-if="filteredLandmarks.length" class="space-y-4">
          <article
            v-for="landmark in filteredLandmarks"
            :key="landmark.id"
            class="flex flex-col gap-4 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-center"
          >
            <img
              :src="landmark.image"
              :alt="landmark.name"
              class="h-28 w-full rounded-lg object-cover sm:w-40"
            />

            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="text-lg font-bold text-gray-900">
                  {{ landmark.name }}
                </h3>

                <span
                  v-if="landmark.status === 'draft'"
                  class="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800"
                >
                  مسودة
                </span>

                <span
                  v-else
                  class="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800"
                >
                  منشور
                </span>
              </div>

              <p v-if="landmark.nameEn" class="mt-1 text-sm text-gray-500" dir="ltr">
                {{ landmark.nameEn }}
              </p>

              <p class="mt-1 text-sm text-[#176B45]">
                {{ landmark.city || 'غير مرتبط بمدينة' }}
                ·
                {{ landmark.category }}
              </p>

              <p class="mt-2 line-clamp-2 text-sm text-gray-500">
                {{ landmark.shortDescription || 'لم تتم إضافة نبذة مختصرة لهذا المعلم.' }}
              </p>

              <div class="mt-2 flex flex-wrap gap-2 text-xs text-gray-400">
                <span v-if="landmark.imageCredit">المصور: {{ landmark.imageCredit }}</span>
                <span v-if="landmark.imageLicense">الترخيص: {{ landmark.imageLicense }}</span>
              </div>

              <p
                v-if="landmark.latitude !== '' && landmark.longitude !== ''"
                class="mt-2 text-xs font-semibold text-[#176B45]"
                dir="ltr"
              >
                {{ landmark.latitude }}, {{ landmark.longitude }}
              </p>

              <span v-else class="mt-2 inline-block text-xs text-amber-600">
                لم تتم إضافة موقع جغرافي
              </span>

              <span
                v-if="landmark.featured"
                class="mt-2 inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700"
              >
                معلم مميز
              </span>
            </div>

            <div class="flex shrink-0 gap-2">
              <button
                type="button"
                @click="editLandmark(landmark)"
                class="rounded-lg bg-blue-50 px-4 py-2 font-semibold text-blue-700 hover:bg-blue-100"
              >
                تعديل
              </button>

              <button
                type="button"
                @click="removeLandmark(landmark)"
                class="rounded-lg bg-red-50 px-4 py-2 font-semibold text-red-700 hover:bg-red-100"
              >
                حذف
              </button>
            </div>
          </article>
        </div>

        <p v-else-if="!isLoading" class="py-10 text-center text-gray-500">
          لا توجد معالم تطابق البحث.
        </p>
      </section>
    </main>

    <MainFooter />
  </div>
</template>
