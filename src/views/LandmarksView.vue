<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

import { Landmark, BookOpen } from 'lucide-vue-next'

import MainNavbar from '../components/layout/MainNavbar.vue'
import MainFooter from '../components/layout/MainFooter.vue'
import ContentCard from '../components/common/ContentCard.vue'
import SearchBar from '../components/common/SearchBar.vue'

import { landmarks as localLandmarks } from '../data/landmarks'
import { API_BASE_URL } from '../services/apiConfig.js'

const { locale } = useI18n()

const isArabic = computed(() => locale.value === 'ar')
const direction = computed(() => (isArabic.value ? 'rtl' : 'ltr'))

const API_URL = `${API_BASE_URL}/landmarks`

const landmarks = ref([])
const searchQuery = ref('')
const favorites = ref([])
const isLoading = ref(true)
const errorMessage = ref('')

// البحث عن بيانات المعلم المحلية حسب slug
function getLocalLandmark(slug) {
  return localLandmarks.find((item) => item.slug === slug) || {}
}

// تحويل المعلم المحلي إلى الشكل المستخدم في الصفحة
function normalizeLocalLandmark(item) {
  return {
    ...item,

    // الاحتفاظ بالمعرّف المحلي
    id: item.id,

    name: item.name || '',
    nameEn: item.nameEn || '',

    slug: item.slug || '',

    city: item.city || 'فلسطين',
    cityEn: item.cityEn || '',

    category: item.category || 'معلم تاريخي',
    categoryEn: item.categoryEn || '',

    // النبذة القصيرة
    description: item.description || '',
    descriptionEn: item.shortDescriptionEn || item.descriptionEn || '',

    // الوصف الكامل
    // لا نستبدل الوصف الكامل بالنبذة الإنجليزية
    fullDescription: item.fullDescription || item.description || '',
    fullDescriptionEn: item.descriptionEn || '',

    image: item.image || '',

    featured: item.featured ?? false,

    imageCredit: item.imageCredit || '',
    imageLicense: item.imageLicense || '',
    imageSource: item.imageSource || '',
  }
}

// تحويل بيانات API ودمجها مع البيانات المحلية
function normalizeApiLandmark(item) {
  const local = getLocalLandmark(item.slug)

  return {
    // الاحتفاظ ببيانات API الأصلية
    ...item,

    id: item.id ?? local.id,

    name: item.title_ar || local.name || '',
    nameEn: item.title_en || local.nameEn || '',

    slug: item.slug || '',

    city: item.city?.name_ar || item.extra_data?.city_name || local.city || 'فلسطين',

    cityEn: item.city?.name_en || item.extra_data?.city_name_en || local.cityEn || '',

    category: item.extra_data?.category || local.category || 'معلم تاريخي',

    categoryEn: item.extra_data?.category_en || local.categoryEn || '',

    // النبذة القصيرة
    description: item.short_description || local.description || '',

    descriptionEn:
      item.short_description_en || local.shortDescriptionEn || local.descriptionEn || '',

    // الوصف الكامل
    fullDescription: item.description || local.fullDescription || local.description || '',

    fullDescriptionEn: item.description_en || local.descriptionEn || '',

    image: item.image || local.image || '',

    featured: item.extra_data?.featured ?? local.featured ?? false,

    imageCredit: item.extra_data?.imageCredit || local.imageCredit || '',

    imageLicense: item.extra_data?.imageLicense || local.imageLicense || '',

    imageSource: item.extra_data?.imageSource || local.imageSource || '',
  }
}

// جلب المواقع التراثية من قاعدة البيانات
async function fetchLandmarks() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const response = await fetch(API_URL)

    if (!response.ok) {
      throw new Error(`Server Error: ${response.status}`)
    }

    const result = await response.json()

    if (!result.success || !Array.isArray(result.data)) {
      throw new Error('Invalid API response format')
    }

    // المعالم المنشورة فقط
    const publishedLandmarks = result.data.filter((item) => item.status === 'published')

    // دمج بيانات API مع البيانات المحلية
    const apiLandmarks = publishedLandmarks.map(normalizeApiLandmark)

    // معرفة المعالم الموجودة في API حسب slug
    const apiSlugs = new Set(apiLandmarks.map((item) => item.slug).filter(Boolean))

    // إضافة المعالم المحلية غير الموجودة في API
    const missingLocalLandmarks = localLandmarks
      .filter((item) => !apiSlugs.has(item.slug))
      .map(normalizeLocalLandmark)

    // دمج القائمتين دون تكرار
    landmarks.value = [...apiLandmarks, ...missingLocalLandmarks]
  } catch (error) {
    console.error('Error fetching heritage sites:', error)

    // عند فشل API نستخدم البيانات المحلية
    landmarks.value = localLandmarks.map(normalizeLocalLandmark)

    // لا نعرض شاشة الخطأ إذا كانت البيانات المحلية متاحة
    if (landmarks.value.length === 0) {
      errorMessage.value = 'fetch_error'
    }
  } finally {
    isLoading.value = false
  }
}

// اختيار اسم الموقع حسب اللغة
function getLandmarkName(landmark) {
  return isArabic.value ? landmark.name || landmark.nameEn : landmark.nameEn || landmark.name
}

// اختيار المدينة حسب اللغة
function getLandmarkCity(landmark) {
  return isArabic.value ? landmark.city || landmark.cityEn : landmark.cityEn || landmark.city
}

// اختيار التصنيف حسب اللغة
function getLandmarkCategory(landmark) {
  return isArabic.value
    ? landmark.category || landmark.categoryEn
    : landmark.categoryEn || landmark.category
}

// اختيار النبذة القصيرة حسب اللغة
function getLandmarkDescription(landmark) {
  return isArabic.value
    ? landmark.description || landmark.descriptionEn
    : landmark.descriptionEn || landmark.description
}

// البحث باللغتين
const filteredLandmarks = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  if (!query) return landmarks.value

  return landmarks.value.filter((landmark) => {
    const searchableFields = [
      landmark.name,
      landmark.nameEn,
      landmark.city,
      landmark.cityEn,
      landmark.category,
      landmark.categoryEn,
      landmark.description,
      landmark.descriptionEn,
      landmark.fullDescription,
      landmark.fullDescriptionEn,
    ]

    return searchableFields.filter(Boolean).join(' ').toLowerCase().includes(query)
  })
})

// إضافة موقع إلى المفضلة أو إزالته
function toggleFavorite(id) {
  if (favorites.value.includes(id)) {
    favorites.value = favorites.value.filter((item) => item !== id)
  } else {
    favorites.value.push(id)
  }
}

// نصوص الصفحة حسب اللغة
const translations = computed(() => ({
  heroBadge: isArabic.value
    ? 'شواهد التاريخ وذاكرة المكان'
    : 'Witnesses of History & the Memory of Place',

  heroTitle: isArabic.value ? 'المعالم التاريخية الفلسطينية' : 'Palestinian Heritage Sites',

  heroDescription: isArabic.value
    ? 'اكتشف المواقع التاريخية والدينية والأثرية التي تحكي تاريخ فلسطين وحضارتها، وتعرّف على الأماكن التي تحمل ذاكرة الأجيال.'
    : 'Explore Palestine’s historic, religious, and archaeological sites, discover their rich history and cultural heritage, and experience the places that preserve generations of memories.',

  landmarksTitle: isArabic.value ? 'المواقع التراثية' : 'Heritage Sites',

  landmarksDescription: isArabic.value
    ? 'مواقع ومعالم تحكي تاريخ فلسطين'
    : 'Places that tell the story of Palestine',

  heritageTitle: isArabic.value ? 'تاريخ وحضارة' : 'Heritage & Civilization',

  heritageDescription: isArabic.value
    ? 'حكايات وهوية متوارثة'
    : 'Stories and a living cultural identity',

  sectionLabel: isArabic.value ? 'ذاكرة فلسطين عبر العصور' : 'Palestine Through the Ages',

  sectionTitle: isArabic.value ? 'استكشف المواقع التراثية' : 'Explore Heritage Sites',

  sectionDescription: isArabic.value
    ? 'مواقع تاريخية وأثرية تحكي قصص الحضارة والتراث الفلسطيني.'
    : 'Historic and archaeological sites that tell the story of Palestinian history and heritage.',

  resultCount: isArabic.value ? 'نتيجة' : 'results',

  searchTitle: isArabic.value ? 'ابحث عن موقع تراثي' : 'Search Heritage Sites',

  searchPlaceholder: isArabic.value
    ? 'اكتب اسم الموقع أو المدينة أو نوع المعلم...'
    : 'Search by site name, city, or site type...',

  loadingTitle: isArabic.value ? 'جارٍ تحميل المواقع التراثية...' : 'Loading heritage sites...',

  loadingDescription: isArabic.value
    ? 'يرجى الانتظار قليلًا.'
    : 'Please wait while we retrieve the information.',

  errorTitle: isArabic.value ? 'تعذر تحميل المواقع التراثية' : 'Unable to Load Heritage Sites',

  errorDescription: isArabic.value
    ? 'تعذر تحميل المواقع التراثية. تأكد من تشغيل خادم Laravel وحاول مرة أخرى.'
    : 'We could not load the heritage sites. Make sure the Laravel server is running and try again.',

  retry: isArabic.value ? 'إعادة المحاولة' : 'Try Again',

  emptyTitle: isArabic.value ? 'لم يتم العثور على نتائج' : 'No Results Found',

  emptyDescription: isArabic.value
    ? 'لم نعثر على موقع يطابق بحثك. جرّب كتابة اسم موقع أو مدينة أخرى.'
    : 'No heritage sites match your search. Try another site or city name.',

  showAll: isArabic.value ? 'عرض جميع المواقع' : 'View All Sites',

  closingTitle: isArabic.value
    ? 'لكل حجر في فلسطين حكاية'
    : 'Every Stone in Palestine Tells a Story',

  closingDescription: isArabic.value
    ? 'مواقع فلسطين التراثية ليست مجرد مبانٍ وأماكن، بل شواهد تحمل تاريخًا طويلًا وذاكرة ثقافية تستحق الاكتشاف والحفاظ عليها.'
    : 'Palestine’s heritage sites are more than buildings and landmarks. They are living witnesses to a rich history and cultural memory worth discovering and preserving.',

  heroImageAlt: isArabic.value ? 'موقع تراثي فلسطيني' : 'Palestinian heritage site',
}))

// تحميل البيانات عند فتح الصفحة
onMounted(() => {
  fetchLandmarks()
})
</script>

<template>
  <div class="min-h-screen bg-[#F8F7F2]" :dir="direction" :lang="locale">
    <MainNavbar />

    <main>
      <!-- Hero Section -->
      <section class="relative overflow-hidden bg-[#263D35]">
        <img
          v-if="landmarks[0]?.image"
          :src="landmarks[0].image"
          :alt="translations.heroImageAlt"
          class="absolute inset-0 h-full w-full object-cover opacity-25"
        />

        <div
          class="absolute inset-0 bg-gradient-to-l from-[#172B24]/95 via-[#263D35]/85 to-[#263D35]/50"
        ></div>

        <div class="relative mx-auto max-w-7xl px-6 py-20 text-center sm:py-24">
          <span
            class="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-bold text-[#E5CC91] backdrop-blur-sm"
          >
            <span class="h-2 w-2 rounded-full bg-[#D6B56D]"></span>
            {{ translations.heroBadge }}
          </span>

          <h1 class="mb-6 text-4xl font-black leading-relaxed text-white sm:text-5xl lg:text-6xl">
            {{ translations.heroTitle }}
          </h1>

          <p class="mx-auto max-w-2xl text-base leading-9 text-gray-200 sm:text-lg">
            {{ translations.heroDescription }}
          </p>

          <!-- Information Cards -->
          <div class="mx-auto mt-10 grid max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
            <div
              class="flex items-center gap-4 rounded-2xl border border-white/20 bg-white/10 px-5 py-5 text-start shadow-lg backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-white/15"
            >
              <div
                class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E5CC91]/15 text-[#E5CC91]"
              >
                <Landmark :size="20" :stroke-width="1.8" />
              </div>

              <div>
                <h3 class="text-lg font-black text-[#E5CC91]">
                  {{ translations.landmarksTitle }}
                </h3>

                <p class="mt-1 text-sm text-gray-200">
                  {{ translations.landmarksDescription }}
                </p>
              </div>
            </div>

            <div
              class="flex items-center gap-4 rounded-2xl border border-white/20 bg-white/10 px-5 py-5 text-start shadow-lg backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-white/15"
            >
              <div
                class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E5CC91]/15 text-[#E5CC91]"
              >
                <BookOpen :size="20" :stroke-width="1.8" />
              </div>

              <div>
                <h3 class="text-lg font-black text-[#E5CC91]">
                  {{ translations.heritageTitle }}
                </h3>

                <p class="mt-1 text-sm text-gray-200">
                  {{ translations.heritageDescription }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div
          class="absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-l from-[#176B45] via-[#D6B56D] to-[#A72C35]"
        ></div>
      </section>

      <!-- Heritage Sites Content -->
      <section class="mx-auto max-w-7xl px-6 py-16 sm:py-20">
        <!-- Section Heading -->
        <div class="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span class="mb-3 block text-sm font-bold text-[#A72C35]">
              {{ translations.sectionLabel }}
            </span>

            <h2 class="text-3xl font-black text-[#174B35]">
              {{ translations.sectionTitle }}
            </h2>

            <p class="mt-3 leading-8 text-gray-500">
              {{ translations.sectionDescription }}
            </p>
          </div>

          <span class="w-fit rounded-xl bg-[#E8F1EA] px-5 py-3 text-sm font-bold text-[#176B45]">
            {{ filteredLandmarks.length }} {{ translations.resultCount }}
          </span>
        </div>

        <!-- Search -->
        <div class="mb-12 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
          <div class="mb-3 flex items-center gap-2">
            <span class="text-xl text-[#176B45]">⌕</span>

            <h3 class="font-bold text-[#174B35]">
              {{ translations.searchTitle }}
            </h3>
          </div>

          <SearchBar :placeholder="translations.searchPlaceholder" @search="searchQuery = $event" />
        </div>

        <!-- Loading State -->
        <div
          v-if="isLoading"
          class="rounded-3xl border border-gray-100 bg-white px-6 py-20 text-center shadow-sm"
        >
          <div
            class="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-[#E8EFEA] border-t-[#176B45]"
          ></div>

          <h2 class="text-xl font-bold text-[#174B35]">
            {{ translations.loadingTitle }}
          </h2>

          <p class="mt-3 text-sm text-gray-500">
            {{ translations.loadingDescription }}
          </p>
        </div>

        <!-- Error State -->
        <div
          v-else-if="errorMessage"
          class="rounded-3xl border border-red-100 bg-white px-6 py-20 text-center shadow-sm"
        >
          <h2 class="mb-3 text-2xl font-black text-[#A72C35]">
            {{ translations.errorTitle }}
          </h2>

          <p class="mb-7 text-sm leading-8 text-gray-500">
            {{ translations.errorDescription }}
          </p>

          <button
            type="button"
            class="rounded-xl bg-[#176B45] px-7 py-3 font-bold text-white transition hover:bg-[#105437]"
            @click="fetchLandmarks"
          >
            {{ translations.retry }}
          </button>
        </div>

        <!-- Heritage Sites Grid -->
        <div
          v-else-if="filteredLandmarks.length"
          class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3"
        >
          <ContentCard
            v-for="landmark in filteredLandmarks"
            :key="landmark.slug || landmark.id"
            :title="getLandmarkName(landmark)"
            :description="getLandmarkDescription(landmark)"
            :location="getLandmarkCity(landmark)"
            :category="getLandmarkCategory(landmark)"
            :image="landmark.image"
            :link="`/landmarks/${landmark.slug}`"
            :is-favorite="favorites.includes(landmark.id)"
            @toggle-favorite="toggleFavorite(landmark.id)"
          />
        </div>

        <!-- Empty Search Result -->
        <div
          v-else
          class="rounded-3xl border border-gray-100 bg-white px-6 py-20 text-center shadow-sm"
        >
          <div
            class="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#E8EFEA] text-4xl text-[#176B45]"
          >
            ⌕
          </div>

          <h2 class="mb-3 text-2xl font-black text-[#174B35]">
            {{ translations.emptyTitle }}
          </h2>

          <p class="mb-7 text-sm leading-8 text-gray-500">
            {{ translations.emptyDescription }}
          </p>

          <button
            type="button"
            class="rounded-xl bg-[#176B45] px-7 py-3 font-bold text-white transition hover:bg-[#105437]"
            @click="searchQuery = ''"
          >
            {{ translations.showAll }}
          </button>
        </div>
      </section>

      <!-- Closing Banner -->
      <section class="mx-auto max-w-7xl px-6 pb-16">
        <div class="rounded-3xl bg-[#263D35] px-7 py-10 text-center sm:px-12">
          <span class="mb-4 block text-3xl text-[#D6B56D]">✦</span>

          <h2 class="mb-4 text-2xl font-black text-white">
            {{ translations.closingTitle }}
          </h2>

          <p class="mx-auto max-w-2xl leading-8 text-gray-200">
            {{ translations.closingDescription }}
          </p>
        </div>
      </section>
    </main>

    <MainFooter />
  </div>
</template>
