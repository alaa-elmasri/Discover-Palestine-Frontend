<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowRight,
  Plus,
  Pencil,
  Trash2,
  Utensils,
  Search,
  Save,
  X,
  RotateCcw,
} from 'lucide-vue-next'

import MainNavbar from '../components/layout/MainNavbar.vue'
import MainFooter from '../components/layout/MainFooter.vue'
import { getToken } from '../utils/auth.js'
import { API_BASE_URL } from '../services/apiConfig.js'

const router = useRouter()

const API_URL = `${API_BASE_URL}/foods`
const ADMIN_API_URL = `${API_BASE_URL}/admin/foods`

const foods = ref([])
const searchQuery = ref('')

const showForm = ref(false)
const editingId = ref(null)

const loading = ref(false)
const saving = ref(false)
const deletingId = ref(null)

const errorMessage = ref('')
const successMessage = ref('')

const slugManuallyEdited = ref(false)

const emptyForm = () => ({
  name: '',
  nameEn: '',
  slug: '',
  category: '',
  region: '',
  shortDescription: '',
  description: '',
  image: '',
  imageSource: '',
  featured: false,
  status: 'published',
})

const form = ref(emptyForm())
const originalImage = ref('')
const originalImageSource = ref('')

// --------------------------------------------------
// Authentication
// --------------------------------------------------

function getAuthHeaders(json = false) {
  const token = getToken()

  if (!token) {
    throw new Error('انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول مرة أخرى.')
  }

  const headers = {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
  }

  if (json) {
    headers['Content-Type'] = 'application/json'
  }

  return headers
}

// --------------------------------------------------
// API Helpers
// --------------------------------------------------

async function readResponse(response) {
  let result

  try {
    result = await response.json()
  } catch {
    throw new Error('تعذر قراءة استجابة الخادم.')
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول مرة أخرى.')
    }

    if (response.status === 403) {
      throw new Error('ليس لديك صلاحية لتنفيذ هذه العملية.')
    }

    if (result.errors) {
      const firstError = Object.values(result.errors).flat()[0]
      throw new Error(firstError || result.message || 'حدث خطأ أثناء تنفيذ الطلب.')
    }

    throw new Error(result.message || 'حدث خطأ أثناء الاتصال بالخادم.')
  }

  return result
}

function parseExtraData(value) {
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

function getFirstValue(...values) {
  return values.find((value) => value !== null && value !== undefined && value !== '')
}

// --------------------------------------------------
// Slug Generation
// --------------------------------------------------

function generateSlugFromEnglish(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

function generateEnglishNameFromSlug(value) {
  return String(value || '')
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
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
}

function enableAutomaticSlug() {
  slugManuallyEdited.value = false
  form.value.slug = generateSlugFromEnglish(form.value.nameEn)
}

// --------------------------------------------------
// Data Normalization
// --------------------------------------------------

function normalizeFood(food) {
  const extraData = parseExtraData(food.extra_data)

  return {
    id: food.id,
    name: food.title_ar || '',
    nameEn: food.title_en || extraData.name_en || '',
    slug: food.slug || '',

    category: getFirstValue(extraData.category, food.category, ''),
    region: getFirstValue(extraData.region, food.region, ''),

    shortDescription: food.short_description || '',
    description: food.description || '',

    image: food.image || '',
    imageSource: getFirstValue(extraData.imageSource, extraData.image_source, ''),
    featured: Boolean(extraData.featured),
    status: food.status || 'published',
  }
}

// --------------------------------------------------
// Fetch Foods
// --------------------------------------------------

async function fetchFoods() {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await fetch(ADMIN_API_URL, {
      method: 'GET',
      headers: getAuthHeaders(),
    })

    const result = await readResponse(response)

    foods.value = Array.isArray(result.data) ? result.data.map(normalizeFood) : []
  } catch (error) {
    errorMessage.value = error.message || 'تعذر جلب الأكلات الشعبية.'
  } finally {
    loading.value = false
  }
}

// --------------------------------------------------
// Search and Statistics
// --------------------------------------------------

const filteredFoods = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  if (!query) return foods.value

  return foods.value.filter((food) =>
    [
      food.name,
      food.nameEn,
      food.category,
      food.region,
      food.description,
      food.shortDescription,
      food.slug,
      food.status,
    ].some((value) =>
      String(value || '')
        .toLowerCase()
        .includes(query),
    ),
  )
})

const publishedCount = computed(
  () => foods.value.filter((food) => food.status === 'published').length,
)

const draftCount = computed(() => foods.value.filter((food) => food.status === 'draft').length)

// --------------------------------------------------
// Form Controls
// --------------------------------------------------

function openAddForm() {
  editingId.value = null
  form.value = emptyForm()
  originalImage.value = ''
  originalImageSource.value = ''

  slugManuallyEdited.value = false
  errorMessage.value = ''
  successMessage.value = ''

  showForm.value = true

  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  })
}

function openEditForm(food) {
  editingId.value = food.id

  form.value = {
    ...emptyForm(),
    ...food,
  }

  originalImage.value = String(food.image || '').trim()
  originalImageSource.value = String(food.imageSource || '').trim()

  slugManuallyEdited.value = true
  errorMessage.value = ''
  successMessage.value = ''

  showForm.value = true

  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  })
}

function closeForm() {
  if (saving.value) return

  showForm.value = false
  editingId.value = null
  form.value = emptyForm()
  originalImage.value = ''
  originalImageSource.value = ''

  slugManuallyEdited.value = false
  errorMessage.value = ''
}

// --------------------------------------------------
// Prepare and Validate Data
// --------------------------------------------------

function prepareFoodData() {
  return {
    name: String(form.value.name || '').trim(),
    name_en: String(form.value.nameEn || '').trim(),
    slug: String(form.value.slug || '').trim(),
    category: String(form.value.category || '').trim(),
    region: String(form.value.region || '').trim(),

    shortDescription: String(form.value.shortDescription || '').trim(),
    description: String(form.value.description || '').trim(),

    image: String(form.value.image || '').trim() || originalImage.value,
    imageSource: String(form.value.imageSource || '').trim(),
    featured: Boolean(form.value.featured),
    status: form.value.status,
  }
}

function isValidHttpUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function validateForm() {
  if (
    !String(form.value.name || '').trim() ||
    !String(form.value.nameEn || '').trim() ||
    !String(form.value.slug || '').trim() ||
    !String(form.value.category || '').trim() ||
    !String(form.value.region || '').trim() ||
    !String(form.value.description || '').trim()
  ) {
    errorMessage.value = 'يرجى تعبئة جميع الحقول المطلوبة.'
    return false
  }

  if (!String(form.value.image || '').trim() && editingId.value === null) {
    errorMessage.value = 'يرجى إدخال رابط صورة للأكلة الجديدة.'
    return false
  }

  if (!/^[a-zA-Z0-9-]+$/.test(String(form.value.slug || '').trim())) {
    errorMessage.value = 'الرابط المختصر يجب أن يحتوي على أحرف إنجليزية وأرقام وشرطات فقط.'
    return false
  }

  if (!['draft', 'published'].includes(form.value.status)) {
    errorMessage.value = 'يرجى اختيار حالة نشر صحيحة.'
    return false
  }

  const duplicateSlug = foods.value.some(
    (food) =>
      food.slug.toLowerCase() ===
        String(form.value.slug || '')
          .trim()
          .toLowerCase() && food.id !== editingId.value,
  )

  if (duplicateSlug) {
    errorMessage.value = 'هذا الرابط المختصر مستخدم بالفعل، يرجى تغييره.'
    return false
  }

  const imageValue = String(form.value.image || '').trim()
  const imageSourceValue = String(form.value.imageSource || '').trim()
  const imageWasChanged = imageValue !== originalImage.value
  const imageSourceWasChanged = imageSourceValue !== originalImageSource.value

  // Validate only a new or changed image URL.
  // An unchanged existing URL must not prevent editing unrelated fields.
  if ((editingId.value === null || imageWasChanged) && imageValue) {
    if (!isValidHttpUrl(imageValue)) {
      errorMessage.value = 'يرجى إدخال رابط صورة صالح يبدأ بـ http أو https.'
      return false
    }
  }

  // Image source is optional. Validate it only when entered or changed.
  if (imageSourceValue && (editingId.value === null || imageSourceWasChanged)) {
    if (!isValidHttpUrl(imageSourceValue)) {
      errorMessage.value =
        'مصدر الصورة اختياري، لكن إذا أدخلته فيجب أن يكون رابطًا صالحًا يبدأ بـ http أو https.'
      return false
    }
  }

  return true
}

// --------------------------------------------------
// Save Food
// --------------------------------------------------

async function saveFood() {
  errorMessage.value = ''
  successMessage.value = ''

  if (!validateForm()) return

  saving.value = true

  try {
    const foodData = prepareFoodData()
    const isEditing = editingId.value !== null

    const url = isEditing ? `${API_URL}/${editingId.value}` : API_URL

    const response = await fetch(url, {
      method: isEditing ? 'PUT' : 'POST',
      headers: getAuthHeaders(true),
      body: JSON.stringify(foodData),
    })

    const result = await readResponse(response)

    if (result.data) {
      const savedFood = normalizeFood(result.data)

      if (isEditing) {
        const index = foods.value.findIndex((food) => food.id === editingId.value)

        if (index !== -1) {
          foods.value[index] = savedFood
        }
      } else {
        foods.value.unshift(savedFood)
      }
    } else {
      await fetchFoods()
    }

    showForm.value = false
    editingId.value = null
    form.value = emptyForm()
    originalImage.value = ''
    originalImageSource.value = ''
    slugManuallyEdited.value = false

    successMessage.value =
      result.message || (isEditing ? 'تم تعديل الأكلة بنجاح.' : 'تمت إضافة الأكلة بنجاح.')
  } catch (error) {
    errorMessage.value = error.message || 'تعذر حفظ بيانات الأكلة.'
  } finally {
    saving.value = false
  }
}

// --------------------------------------------------
// Delete Food
// --------------------------------------------------

async function confirmDelete(food) {
  const confirmed = window.confirm(`هل أنت متأكد من حذف "${food.name}"؟`)

  if (!confirmed) return

  errorMessage.value = ''
  successMessage.value = ''
  deletingId.value = food.id

  try {
    const response = await fetch(`${API_URL}/${food.id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    })

    const result = await readResponse(response)

    foods.value = foods.value.filter((item) => item.id !== food.id)

    successMessage.value = result.message || 'تم حذف الأكلة بنجاح.'
  } catch (error) {
    errorMessage.value = error.message || 'تعذر حذف الأكلة.'
  } finally {
    deletingId.value = null
  }
}

onMounted(() => {
  fetchFoods()
})
</script>

<template>
  <div class="min-h-screen bg-[#F5F3EE]" dir="rtl">
    <MainNavbar />

    <main class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <!-- Page Header -->
      <div class="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            @click="router.push('/admin')"
            class="mb-4 flex items-center gap-2 text-sm font-semibold text-[#176B45] hover:text-[#105437]"
          >
            <ArrowRight :size="18" />
            العودة إلى لوحة التحكم
          </button>

          <div class="flex items-center gap-3">
            <div
              class="flex h-12 w-12 items-center justify-center rounded-xl bg-[#176B45]/10 text-[#176B45]"
            >
              <Utensils :size="25" />
            </div>

            <div>
              <h1 class="text-2xl font-extrabold text-[#123D2B]">إدارة الأكلات الشعبية</h1>
              <p class="mt-1 text-sm text-gray-500">إضافة وتعديل وحذف الأكلات الفلسطينية.</p>
            </div>
          </div>
        </div>

        <button
          v-if="!showForm"
          type="button"
          @click="openAddForm"
          :disabled="loading"
          class="flex items-center gap-2 rounded-xl bg-[#176B45] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#105437] disabled:opacity-50"
        >
          <Plus :size="19" />
          إضافة أكلة جديدة
        </button>
      </div>

      <!-- Messages -->
      <div
        v-if="successMessage"
        class="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-700"
      >
        {{ successMessage }}
      </div>

      <div
        v-if="errorMessage && !showForm"
        class="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
      >
        {{ errorMessage }}
        <button type="button" @click="fetchFoods" class="mr-2 font-bold underline">
          إعادة المحاولة
        </button>
      </div>

      <!-- Statistics -->
      <div class="mb-6 grid gap-4 sm:grid-cols-3">
        <div class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p class="text-sm text-gray-500">إجمالي الأكلات</p>
          <p class="mt-2 text-3xl font-extrabold text-[#176B45]">{{ foods.length }}</p>
        </div>

        <div class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p class="text-sm text-gray-500">الأكلات المنشورة</p>
          <p class="mt-2 text-3xl font-extrabold text-green-600">{{ publishedCount }}</p>
        </div>

        <div class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p class="text-sm text-gray-500">المسودات</p>
          <p class="mt-2 text-3xl font-extrabold text-amber-600">{{ draftCount }}</p>
        </div>
      </div>

      <!-- Add / Edit Form -->
      <section
        v-if="showForm"
        class="mb-8 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
      >
        <div
          class="flex items-center justify-between border-b border-gray-100 bg-[#123D2B] px-6 py-5"
        >
          <div>
            <h2 class="text-xl font-extrabold text-white">
              {{ editingId !== null ? 'تعديل بيانات الأكلة' : 'إضافة أكلة جديدة' }}
            </h2>
            <p class="mt-1 text-sm text-white/70">أدخل بيانات الأكلة الشعبية.</p>
          </div>

          <button
            type="button"
            @click="closeForm"
            :disabled="saving"
            class="rounded-lg p-2 text-white transition hover:bg-white/10 disabled:opacity-50"
            title="إغلاق النموذج"
          >
            <X :size="21" />
          </button>
        </div>

        <form @submit.prevent="saveFood" class="space-y-6 p-6">
          <!-- Names -->
          <div class="grid gap-5 md:grid-cols-2">
            <div>
              <label class="mb-2 block text-sm font-bold text-gray-700">
                اسم الأكلة بالعربية *
              </label>
              <input
                v-model="form.name"
                type="text"
                required
                class="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#176B45]"
                placeholder="مثال: المسخن الفلسطيني"
              />
            </div>

            <div>
              <label class="mb-2 block text-sm font-bold text-gray-700">
                اسم الأكلة بالإنجليزية *
              </label>
              <input
                v-model="form.nameEn"
                type="text"
                required
                dir="ltr"
                class="w-full rounded-xl border border-gray-200 px-4 py-3 text-left text-sm outline-none transition focus:border-[#176B45]"
                placeholder="Palestinian Musakhan"
                @input="handleEnglishNameInput"
              />
            </div>
          </div>

          <!-- Slug -->
          <div>
            <label class="mb-2 block text-sm font-bold text-gray-700">
              الرابط المختصر (Slug) *
            </label>

            <div class="flex flex-wrap gap-2">
              <input
                v-model="form.slug"
                type="text"
                required
                dir="ltr"
                class="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3 text-left text-sm outline-none transition focus:border-[#176B45]"
                placeholder="palestinian-musakhan"
                @input="handleSlugInput"
              />

              <button
                type="button"
                @click="generateEnglishName"
                class="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                <RotateCcw :size="17" />
                توليد الاسم الإنجليزي
              </button>

              <button
                type="button"
                @click="enableAutomaticSlug"
                class="flex items-center gap-2 rounded-xl bg-[#176B45]/10 px-4 py-3 text-sm font-semibold text-[#176B45] transition hover:bg-[#176B45]/20"
              >
                <RotateCcw :size="17" />
                تفعيل التوليد التلقائي
              </button>
            </div>

            <p class="mt-2 text-xs text-gray-400">
              يتم إنشاء الرابط تلقائيًا من الاسم الإنجليزي، ويمكنك تعديله يدويًا.
            </p>
          </div>

          <!-- Category and Region -->
          <div class="grid gap-5 md:grid-cols-2">
            <div>
              <label class="mb-2 block text-sm font-bold text-gray-700">التصنيف *</label>
              <input
                v-model="form.category"
                type="text"
                required
                class="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#176B45]"
                placeholder="مثال: طبق رئيسي أو حلويات"
              />
            </div>

            <div>
              <label class="mb-2 block text-sm font-bold text-gray-700">المنطقة *</label>
              <input
                v-model="form.region"
                type="text"
                required
                class="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#176B45]"
                placeholder="مثال: نابلس"
              />
            </div>
          </div>

          <!-- Arabic Short Description -->
          <div>
            <label class="mb-2 block text-sm font-bold text-gray-700">
              الوصف المختصر بالعربية
            </label>
            <textarea
              v-model="form.shortDescription"
              rows="2"
              class="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#176B45]"
              placeholder="نبذة قصيرة عن الأكلة..."
            ></textarea>
          </div>

          <!-- Arabic Description -->
          <div>
            <label class="mb-2 block text-sm font-bold text-gray-700">
              وصف الأكلة بالعربية *
            </label>
            <textarea
              v-model="form.description"
              rows="5"
              required
              class="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#176B45]"
              placeholder="اكتب وصفًا تفصيليًا عن الأكلة ومكوناتها وطريقة تحضيرها..."
            ></textarea>
            <p class="mt-2 text-xs leading-6 text-gray-500">
              ستتم محاولة ترجمة الوصف تلقائيًا إلى الإنجليزية عند حفظ الأكلة.
            </p>
          </div>

          <!-- Image -->
          <div class="grid gap-5 md:grid-cols-2">
            <div>
              <label class="mb-2 block text-sm font-bold text-gray-700">رابط الصورة *</label>
              <input
                v-model="form.image"
                type="text"
                dir="ltr"
                :required="editingId === null"
                class="w-full rounded-xl border border-gray-200 px-4 py-3 text-left text-sm outline-none focus:border-[#176B45]"
                placeholder="https://example.com/image.jpg"
              />
              <p v-if="editingId !== null" class="mt-1 text-xs text-gray-400">
                اترك الحقل فارغًا للاحتفاظ بالصورة الحالية.
              </p>
            </div>

            <div>
              <label class="mb-2 block text-sm font-bold text-gray-700">مصدر الصورة</label>
              <input
                v-model="form.imageSource"
                type="text"
                dir="ltr"
                class="w-full rounded-xl border border-gray-200 px-4 py-3 text-left text-sm outline-none focus:border-[#176B45]"
                placeholder="https://example.com/source"
              />
            </div>
          </div>

          <!-- Status -->
          <div>
            <label class="mb-2 block text-sm font-bold text-gray-700">حالة النشر *</label>
            <select
              v-model="form.status"
              required
              class="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#176B45]"
            >
              <option value="published">منشورة — تظهر للزوار</option>
              <option value="draft">مسودة — لا تظهر للزوار</option>
            </select>
          </div>

          <!-- Featured -->
          <label class="flex cursor-pointer items-center gap-3 text-sm font-semibold text-gray-700">
            <input v-model="form.featured" type="checkbox" class="h-4 w-4 accent-[#176B45]" />
            عرض الأكلة ضمن الأكلات المميزة
          </label>

          <!-- Error -->
          <p
            v-if="errorMessage"
            class="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
          >
            {{ errorMessage }}
          </p>

          <!-- Actions -->
          <div class="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              @click="closeForm"
              :disabled="saving"
              class="rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              إلغاء
            </button>

            <button
              type="submit"
              :disabled="saving"
              class="flex items-center gap-2 rounded-xl bg-[#176B45] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#105437] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save :size="18" />
              {{ saving ? 'جارٍ الحفظ...' : editingId !== null ? 'حفظ التعديلات' : 'إضافة الأكلة' }}
            </button>
          </div>
        </form>
      </section>

      <!-- Search -->
      <div class="relative mb-6">
        <Search :size="20" class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="ابحث عن أكلة أو منطقة أو تصنيف..."
          class="w-full rounded-xl border border-gray-200 bg-white py-3 pr-12 pl-4 text-sm outline-none transition focus:border-[#176B45]"
        />
      </div>

      <!-- Foods Table -->
      <div class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full min-w-[1000px] text-right">
            <thead class="bg-[#123D2B] text-white">
              <tr>
                <th class="px-5 py-4 text-sm font-bold">الأكلة</th>
                <th class="px-5 py-4 text-sm font-bold">التصنيف</th>
                <th class="px-5 py-4 text-sm font-bold">المنطقة</th>
                <th class="px-5 py-4 text-sm font-bold">مميزة</th>
                <th class="px-5 py-4 text-sm font-bold">حالة النشر</th>
                <th class="px-5 py-4 text-sm font-bold">الإجراءات</th>
              </tr>
            </thead>

            <tbody>
              <tr v-if="loading">
                <td colspan="6" class="px-5 py-12 text-center text-sm text-gray-500">
                  جارٍ تحميل الأكلات الشعبية...
                </td>
              </tr>

              <template v-else>
                <tr
                  v-for="food in filteredFoods"
                  :key="food.id"
                  class="border-b border-gray-100 transition hover:bg-[#F5F3EE]/70"
                >
                  <td class="px-5 py-4">
                    <div class="flex items-center gap-3">
                      <img
                        v-if="food.image"
                        :src="food.image"
                        :alt="food.name"
                        class="h-14 w-16 rounded-lg object-cover"
                      />

                      <div
                        v-else
                        class="flex h-14 w-16 items-center justify-center rounded-lg bg-gray-100 text-gray-400"
                      >
                        <Utensils :size="20" />
                      </div>

                      <div>
                        <p class="font-bold text-[#123D2B]">{{ food.name }}</p>
                        <p class="mt-1 text-xs text-gray-500">{{ food.nameEn }}</p>
                        <p class="mt-1 text-xs text-gray-400">{{ food.slug }}</p>
                      </div>
                    </div>
                  </td>

                  <td class="px-5 py-4 text-sm text-gray-600">{{ food.category }}</td>
                  <td class="px-5 py-4 text-sm text-gray-600">{{ food.region }}</td>

                  <td class="px-5 py-4">
                    <span
                      :class="
                        food.featured ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      "
                      class="rounded-full px-3 py-1 text-xs font-semibold"
                    >
                      {{ food.featured ? 'نعم' : 'لا' }}
                    </span>
                  </td>

                  <td class="px-5 py-4">
                    <span
                      :class="
                        food.status === 'published'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-amber-100 text-amber-700'
                      "
                      class="rounded-full px-3 py-1 text-xs font-semibold"
                    >
                      {{ food.status === 'published' ? 'منشورة' : 'مسودة' }}
                    </span>
                  </td>

                  <td class="px-5 py-4">
                    <div class="flex items-center gap-2">
                      <button
                        type="button"
                        @click="openEditForm(food)"
                        title="تعديل"
                        class="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                      >
                        <Pencil :size="17" />
                      </button>

                      <button
                        type="button"
                        @click="confirmDelete(food)"
                        :disabled="deletingId === food.id"
                        title="حذف"
                        class="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                      >
                        <Trash2 :size="17" />
                      </button>
                    </div>
                  </td>
                </tr>

                <tr v-if="filteredFoods.length === 0">
                  <td colspan="6" class="px-5 py-12 text-center text-sm text-gray-500">
                    {{
                      searchQuery
                        ? 'لم يتم العثور على أكلات مطابقة للبحث.'
                        : 'لا توجد أكلات شعبية حاليًا.'
                    }}
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </div>
    </main>

    <MainFooter />
  </div>
</template>
