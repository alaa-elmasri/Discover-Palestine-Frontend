<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowRight,
  Plus,
  Pencil,
  Trash2,
  Shirt,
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

const API_URL = `${API_BASE_URL}/clothing`
const ADMIN_API_URL = `${API_BASE_URL}/admin/clothing`

const clothing = ref([])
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

  if (typeof value === 'object') return value

  if (typeof value === 'string') {
    try {
      return JSON.parse(value)
    } catch {
      return {}
    }
  }

  return {}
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

function normalizeClothing(item) {
  const extraData = parseExtraData(item.extra_data)

  return {
    id: item.id,
    name: item.title_ar || '',
    nameEn: item.title_en || '',
    slug: item.slug || '',
    category: extraData.category || '',
    region: extraData.region || '',
    shortDescription: item.short_description || '',
    description: item.description || '',
    image: item.image || '',
    imageSource: extraData.imageSource || '',
    featured: Boolean(extraData.featured),
    status: item.status || 'published',
  }
}

// --------------------------------------------------
// Fetch Clothing
// --------------------------------------------------

async function fetchClothing() {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await fetch(ADMIN_API_URL, {
      method: 'GET',
      headers: getAuthHeaders(),
    })

    const result = await readResponse(response)

    clothing.value = Array.isArray(result.data) ? result.data.map(normalizeClothing) : []
  } catch (error) {
    errorMessage.value = error.message || 'تعذر جلب الملابس التراثية.'
  } finally {
    loading.value = false
  }
}

// --------------------------------------------------
// Search and Statistics
// --------------------------------------------------

const filteredClothing = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  if (!query) return clothing.value

  return clothing.value.filter((item) =>
    [
      item.name,
      item.nameEn,
      item.category,
      item.region,
      item.description,
      item.shortDescription,
      item.slug,
      item.status,
    ].some((value) =>
      String(value || '')
        .toLowerCase()
        .includes(query),
    ),
  )
})

const publishedCount = computed(
  () => clothing.value.filter((item) => item.status === 'published').length,
)

const draftCount = computed(() => clothing.value.filter((item) => item.status === 'draft').length)

// --------------------------------------------------
// Form Controls
// --------------------------------------------------

function openAddForm() {
  editingId.value = null
  form.value = emptyForm()

  slugManuallyEdited.value = false
  errorMessage.value = ''
  successMessage.value = ''

  showForm.value = true

  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  })
}

function openEditForm(item) {
  editingId.value = item.id

  form.value = {
    ...emptyForm(),
    ...item,
  }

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

  slugManuallyEdited.value = false
  errorMessage.value = ''
}

// --------------------------------------------------
// Prepare and Validate Data
// --------------------------------------------------

function prepareClothingData() {
  return {
    name: form.value.name.trim(),
    name_en: form.value.nameEn.trim(),
    slug: form.value.slug.trim(),
    category: form.value.category.trim(),
    region: form.value.region.trim(),
    shortDescription: form.value.shortDescription.trim(),
    description: form.value.description.trim(),
    image: form.value.image.trim(),
    imageSource: form.value.imageSource.trim(),
    featured: Boolean(form.value.featured),
    status: form.value.status,
  }
}

function validateForm() {
  if (
    !form.value.name.trim() ||
    !form.value.nameEn.trim() ||
    !form.value.slug.trim() ||
    !form.value.category.trim() ||
    !form.value.region.trim() ||
    !form.value.description.trim()
  ) {
    errorMessage.value = 'يرجى تعبئة جميع الحقول المطلوبة.'
    return false
  }

  if (!/^[a-zA-Z0-9-]+$/.test(form.value.slug.trim())) {
    errorMessage.value = 'الرابط المختصر يجب أن يحتوي على أحرف إنجليزية وأرقام وشرطات فقط.'
    return false
  }

  if (!['draft', 'published'].includes(form.value.status)) {
    errorMessage.value = 'يرجى اختيار حالة نشر صحيحة.'
    return false
  }

  const duplicateSlug = clothing.value.some(
    (item) =>
      item.slug.toLowerCase() === form.value.slug.trim().toLowerCase() &&
      item.id !== editingId.value,
  )

  if (duplicateSlug) {
    errorMessage.value = 'هذا الرابط المختصر مستخدم بالفعل، يرجى تغييره.'
    return false
  }

  try {
    if (form.value.image.trim()) {
      new URL(form.value.image.trim())
    }

    if (form.value.imageSource.trim()) {
      new URL(form.value.imageSource.trim())
    }
  } catch {
    errorMessage.value = 'يرجى إدخال رابط صورة أو مصدر صورة صالح.'
    return false
  }

  return true
}

// --------------------------------------------------
// Save Clothing
// --------------------------------------------------

async function saveClothing() {
  errorMessage.value = ''
  successMessage.value = ''

  if (!validateForm()) return

  saving.value = true

  try {
    const clothingData = prepareClothingData()
    const isEditing = editingId.value !== null

    const url = isEditing ? `${API_URL}/${editingId.value}` : API_URL

    const response = await fetch(url, {
      method: isEditing ? 'PUT' : 'POST',
      headers: getAuthHeaders(true),
      body: JSON.stringify(clothingData),
    })

    const result = await readResponse(response)

    if (result.data) {
      const savedItem = normalizeClothing(result.data)

      if (isEditing) {
        const index = clothing.value.findIndex((item) => item.id === editingId.value)

        if (index !== -1) {
          clothing.value[index] = savedItem
        }
      } else {
        clothing.value.unshift(savedItem)
      }
    }

    showForm.value = false
    editingId.value = null
    form.value = emptyForm()
    slugManuallyEdited.value = false

    successMessage.value =
      result.message || (isEditing ? 'تم تعديل بيانات اللباس بنجاح.' : 'تمت إضافة اللباس بنجاح.')
  } catch (error) {
    errorMessage.value = error.message || 'تعذر حفظ بيانات اللباس.'
  } finally {
    saving.value = false
  }
}

// --------------------------------------------------
// Delete Clothing
// --------------------------------------------------

async function confirmDelete(item) {
  const confirmed = window.confirm(`هل أنت متأكد من حذف "${item.name}"؟`)

  if (!confirmed) return

  errorMessage.value = ''
  successMessage.value = ''
  deletingId.value = item.id

  try {
    const response = await fetch(`${API_URL}/${item.id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    })

    const result = await readResponse(response)

    clothing.value = clothing.value.filter((currentItem) => currentItem.id !== item.id)

    successMessage.value = result.message || 'تم حذف اللباس بنجاح.'
  } catch (error) {
    errorMessage.value = error.message || 'تعذر حذف اللباس.'
  } finally {
    deletingId.value = null
  }
}

onMounted(() => {
  fetchClothing()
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
              <Shirt :size="25" />
            </div>

            <div>
              <h1 class="text-2xl font-extrabold text-[#123D2B]">إدارة الملابس التراثية</h1>

              <p class="mt-1 text-sm text-gray-500">
                إضافة وتعديل وحذف الملابس والأزياء الفلسطينية التراثية.
              </p>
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
          إضافة لباس جديد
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

        <button type="button" @click="fetchClothing" class="mr-2 font-bold underline">
          إعادة المحاولة
        </button>
      </div>

      <!-- Statistics -->
      <div class="mb-6 grid gap-4 sm:grid-cols-3">
        <div class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p class="text-sm text-gray-500">إجمالي الملابس</p>
          <p class="mt-2 text-3xl font-extrabold text-[#176B45]">
            {{ clothing.length }}
          </p>
        </div>

        <div class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p class="text-sm text-gray-500">الملابس المنشورة</p>
          <p class="mt-2 text-3xl font-extrabold text-green-600">
            {{ publishedCount }}
          </p>
        </div>

        <div class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p class="text-sm text-gray-500">المسودات</p>
          <p class="mt-2 text-3xl font-extrabold text-amber-600">
            {{ draftCount }}
          </p>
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
              {{ editingId !== null ? 'تعديل بيانات اللباس' : 'إضافة لباس جديد' }}
            </h2>

            <p class="mt-1 text-sm text-white/70">أدخل بيانات الزي أو اللباس التراثي.</p>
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

        <form @submit.prevent="saveClothing" class="space-y-6 p-6">
          <!-- Names -->
          <div class="grid gap-5 md:grid-cols-2">
            <div>
              <label class="mb-2 block text-sm font-bold text-gray-700">
                اسم اللباس بالعربية *
              </label>

              <input
                v-model="form.name"
                type="text"
                required
                class="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#176B45]"
                placeholder="مثال: الثوب الفلسطيني المطرز"
              />
            </div>

            <div>
              <label class="mb-2 block text-sm font-bold text-gray-700">
                اسم اللباس بالإنجليزية *
              </label>

              <input
                v-model="form.nameEn"
                type="text"
                required
                dir="ltr"
                class="w-full rounded-xl border border-gray-200 px-4 py-3 text-left text-sm outline-none transition focus:border-[#176B45]"
                placeholder="Palestinian Embroidered Dress"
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
                placeholder="palestinian-embroidered-dress"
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
              <label class="mb-2 block text-sm font-bold text-gray-700"> التصنيف * </label>

              <input
                v-model="form.category"
                type="text"
                required
                class="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#176B45]"
                placeholder="مثال: ثوب تقليدي"
              />
            </div>

            <div>
              <label class="mb-2 block text-sm font-bold text-gray-700"> المنطقة * </label>

              <input
                v-model="form.region"
                type="text"
                required
                class="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#176B45]"
                placeholder="مثال: بيت لحم"
              />
            </div>
          </div>

          <!-- Short Description -->
          <div>
            <label class="mb-2 block text-sm font-bold text-gray-700"> الوصف المختصر </label>

            <textarea
              v-model="form.shortDescription"
              rows="2"
              class="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#176B45]"
              placeholder="نبذة قصيرة عن اللباس التراثي..."
            ></textarea>
          </div>

          <!-- Description -->
          <div>
            <label class="mb-2 block text-sm font-bold text-gray-700"> وصف اللباس * </label>

            <textarea
              v-model="form.description"
              rows="4"
              required
              class="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#176B45]"
              placeholder="اكتب وصفًا تفصيليًا عن اللباس وتطريزه وأهميته التراثية..."
            ></textarea>
          </div>

          <!-- Image -->
          <div class="grid gap-5 md:grid-cols-2">
            <div>
              <label class="mb-2 block text-sm font-bold text-gray-700"> رابط الصورة </label>

              <input
                v-model="form.image"
                type="url"
                dir="ltr"
                class="w-full rounded-xl border border-gray-200 px-4 py-3 text-left text-sm outline-none focus:border-[#176B45]"
                placeholder="https://example.com/image.jpg"
              />

              <p class="mt-1 text-xs text-gray-400">يمكن ترك الحقل فارغًا وإضافة الصورة لاحقًا.</p>
            </div>

            <div>
              <label class="mb-2 block text-sm font-bold text-gray-700"> مصدر الصورة </label>

              <input
                v-model="form.imageSource"
                type="url"
                dir="ltr"
                class="w-full rounded-xl border border-gray-200 px-4 py-3 text-left text-sm outline-none focus:border-[#176B45]"
                placeholder="https://example.com/source"
              />
            </div>
          </div>

          <!-- Image Preview -->
          <div v-if="form.image.trim()">
            <p class="mb-2 text-sm font-bold text-gray-700">معاينة الصورة</p>

            <img
              :src="form.image"
              alt="معاينة صورة اللباس"
              class="h-48 max-w-sm rounded-xl border border-gray-200 object-cover"
            />
          </div>

          <!-- Status -->
          <div>
            <label class="mb-2 block text-sm font-bold text-gray-700"> حالة النشر * </label>

            <select
              v-model="form.status"
              required
              class="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#176B45]"
            >
              <option value="published">منشور — يظهر للزوار</option>
              <option value="draft">مسودة — لا يظهر للزوار</option>
            </select>
          </div>

          <!-- Featured -->
          <label class="flex cursor-pointer items-center gap-3 text-sm font-semibold text-gray-700">
            <input v-model="form.featured" type="checkbox" class="h-4 w-4 accent-[#176B45]" />

            عرض اللباس ضمن الملابس التراثية المميزة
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

              {{ saving ? 'جارٍ الحفظ...' : editingId !== null ? 'حفظ التعديلات' : 'إضافة اللباس' }}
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
          placeholder="ابحث عن لباس أو منطقة أو تصنيف..."
          class="w-full rounded-xl border border-gray-200 bg-white py-3 pr-12 pl-4 text-sm outline-none transition focus:border-[#176B45]"
        />
      </div>

      <!-- Clothing Table -->
      <div class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full min-w-[1000px] text-right">
            <thead class="bg-[#123D2B] text-white">
              <tr>
                <th class="px-5 py-4 text-sm font-bold">اللباس</th>
                <th class="px-5 py-4 text-sm font-bold">التصنيف</th>
                <th class="px-5 py-4 text-sm font-bold">المنطقة</th>
                <th class="px-5 py-4 text-sm font-bold">مميز</th>
                <th class="px-5 py-4 text-sm font-bold">حالة النشر</th>
                <th class="px-5 py-4 text-sm font-bold">الإجراءات</th>
              </tr>
            </thead>

            <tbody>
              <tr v-if="loading">
                <td colspan="6" class="px-5 py-12 text-center text-sm text-gray-500">
                  جارٍ تحميل الملابس التراثية...
                </td>
              </tr>

              <template v-else>
                <tr
                  v-for="item in filteredClothing"
                  :key="item.id"
                  class="border-b border-gray-100 transition hover:bg-[#F5F3EE]/70"
                >
                  <td class="px-5 py-4">
                    <div class="flex items-center gap-3">
                      <img
                        v-if="item.image"
                        :src="item.image"
                        :alt="item.name"
                        class="h-14 w-16 rounded-lg object-cover"
                      />

                      <div
                        v-else
                        class="flex h-14 w-16 items-center justify-center rounded-lg bg-[#F7F4EA] text-[#176B45]"
                      >
                        <Shirt :size="25" />
                      </div>

                      <div>
                        <p class="font-bold text-[#123D2B]">
                          {{ item.name }}
                        </p>

                        <p class="mt-1 text-xs text-gray-500">
                          {{ item.nameEn }}
                        </p>

                        <p class="mt-1 text-xs text-gray-400">
                          {{ item.slug }}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td class="px-5 py-4 text-sm text-gray-600">
                    {{ item.category }}
                  </td>

                  <td class="px-5 py-4 text-sm text-gray-600">
                    {{ item.region }}
                  </td>

                  <td class="px-5 py-4">
                    <span
                      :class="
                        item.featured ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      "
                      class="rounded-full px-3 py-1 text-xs font-semibold"
                    >
                      {{ item.featured ? 'نعم' : 'لا' }}
                    </span>
                  </td>

                  <td class="px-5 py-4">
                    <span
                      :class="
                        item.status === 'published'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-amber-100 text-amber-700'
                      "
                      class="rounded-full px-3 py-1 text-xs font-semibold"
                    >
                      {{ item.status === 'published' ? 'منشور' : 'مسودة' }}
                    </span>
                  </td>

                  <td class="px-5 py-4">
                    <div class="flex items-center gap-2">
                      <button
                        type="button"
                        @click="openEditForm(item)"
                        title="تعديل"
                        class="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                      >
                        <Pencil :size="17" />
                      </button>

                      <button
                        type="button"
                        @click="confirmDelete(item)"
                        :disabled="deletingId === item.id"
                        title="حذف"
                        class="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                      >
                        <Trash2 :size="17" />
                      </button>
                    </div>
                  </td>
                </tr>

                <tr v-if="filteredClothing.length === 0">
                  <td colspan="6" class="px-5 py-12 text-center text-sm text-gray-500">
                    {{
                      searchQuery
                        ? 'لم يتم العثور على ملابس مطابقة للبحث.'
                        : 'لا توجد ملابس تراثية حاليًا.'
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
