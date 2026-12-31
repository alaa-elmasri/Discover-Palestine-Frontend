<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

import MainNavbar from '../components/layout/MainNavbar.vue'
import MainFooter from '../components/layout/MainFooter.vue'
import ContentCard from '../components/common/ContentCard.vue'
import SearchBar from '../components/common/SearchBar.vue'

import { cities as localCities } from '../data/cities.js'
import { API_BASE_URL } from '../services/apiConfig.js'

const { locale } = useI18n()

const isArabic = computed(() => locale.value === 'ar')
const direction = computed(() => (isArabic.value ? 'rtl' : 'ltr'))

const API_URL = `${API_BASE_URL}/cities`

const cities = ref([])
const searchQuery = ref('')
const favorites = ref([])
const isLoading = ref(true)
const errorMessage = ref('')

const translations = computed(() => ({
  heroBadge: isArabic.value ? 'أرض التاريخ والحضارة' : 'Land of History and Civilization',

  heroTitle: isArabic.value ? 'المدن الفلسطينية' : 'Palestinian Cities',

  heroDescription: isArabic.value
    ? 'من القدس العريقة إلى يافا الساحلية، اكتشف المدن الفلسطينية وتعرّف على تاريخها ومعالمها وتراثها الأصيل.'
    : 'From historic Jerusalem to coastal Jaffa, discover Palestinian cities and explore their history, landmarks, and authentic heritage.',

  citiesTitle: isArabic.value ? 'المدن الفلسطينية' : 'Palestinian Cities',

  citiesDescription: isArabic.value
    ? 'من القدس العريقة إلى يافا الساحلية'
    : 'From historic Jerusalem to coastal Jaffa',

  heritageTitle: isArabic.value ? 'تاريخ وتراث' : 'History and Heritage',

  heritageDescription: isArabic.value ? 'حكايات وهوية متوارثة' : 'Stories and an enduring identity',

  sectionLabel: isArabic.value ? 'جولة في أرجاء فلسطين' : 'A Journey Across Palestine',

  sectionTitle: isArabic.value ? 'اكتشف المدن' : 'Discover the Cities',

  sectionDescription: isArabic.value
    ? 'لكل مدينة حكاية تستحق أن تُروى.'
    : 'Every city has a story worth telling.',

  loadingCount: isArabic.value ? 'جاري التحميل...' : 'Loading...',

  resultCount: isArabic.value ? 'نتيجة' : 'results',

  searchTitle: isArabic.value ? 'ابحث عن مدينة' : 'Search for a City',

  searchPlaceholder: isArabic.value
    ? 'اكتب اسم المدينة أو المنطقة...'
    : 'Enter a city or region name...',

  loadingTitle: isArabic.value ? 'جاري تحميل المدن الفلسطينية...' : 'Loading Palestinian cities...',

  loadingDescription: isArabic.value
    ? 'نجهز لك معلومات المدن من قاعدة البيانات.'
    : 'Fetching city information from the database.',

  errorTitle: isArabic.value
    ? 'حدث خطأ أثناء تحميل المدن'
    : 'An Error Occurred While Loading Cities',

  errorDescription: isArabic.value
    ? 'تعذر تحميل المدن الفلسطينية. تأكد من تشغيل الخادم وحاول مرة أخرى.'
    : 'Unable to load Palestinian cities. Make sure the server is running and try again.',

  retry: isArabic.value ? 'إعادة المحاولة' : 'Try Again',

  cityCategory: isArabic.value ? 'مدينة فلسطينية' : 'Palestinian City',

  emptyTitle: isArabic.value ? 'لم يتم العثور على نتائج' : 'No Results Found',

  emptyDescription: isArabic.value
    ? 'لم نعثر على مدينة تطابق بحثك. جرّب كتابة اسم مدينة أخرى.'
    : 'We could not find a city matching your search. Try another city name.',

  showAll: isArabic.value ? 'عرض جميع المدن' : 'Show All Cities',

  closingTitle: isArabic.value
    ? 'كل مدينة فلسطينية تحمل حكاية'
    : 'Every Palestinian City Has a Story',

  closingDescription: isArabic.value
    ? 'اكتشف تفاصيل المدن الفلسطينية، وتعرّف على معالمها وذاكرتها الثقافية وتراثها المتوارث عبر الأجيال.'
    : 'Discover the details of Palestinian cities, their landmarks, cultural memory, and heritage passed down through generations.',

  heroImageAlt: isArabic.value ? 'مشهد من المدن الفلسطينية' : 'A view of Palestinian cities',
}))

const translatedErrorMessage = computed(() =>
  errorMessage.value ? translations.value.errorDescription : '',
)

// البحث عن بيانات المدينة المحلية باستخدام slug.
function getLocalCity(slug) {
  return localCities.find((city) => city.slug === slug) || {}
}

// توحيد بيانات Laravel مع الترجمات المحلية.

function normalizeCity(city) {
  const local = getLocalCity(city.slug)

  return {
    id: city.id ?? local.id,

    // بيانات Laravel أولاً، والبيانات المحلية بديل عند غيابها.
    name: city.name_ar || city.title_ar || local.name || '',
    nameEn: city.name_en || city.title_en || local.nameEn || '',

    slug: city.slug || local.slug || '',

    region: city.region || local.region || '',
    regionEn: city.region_en || city.regionEn || local.regionEn || '',

    location: city.location || local.location || '',
    locationEn: city.location_en || city.locationEn || local.locationEn || '',

    shortDescription: city.short_description || local.shortDescription || city.description || '',

    shortDescriptionEn:
      city.short_description_en ||
      local.shortDescriptionEn ||
      city.description_en ||
      local.descriptionEn ||
      '',

    description: city.description || local.description || '',
    descriptionEn: city.description_en || local.descriptionEn || '',

    // الحفاظ على الصور والبيانات المحلية الموجودة.
    image: city.image || local.image || '',
    mapUrl: local.mapUrl || city.map_url || '',
    featured: local.featured ?? false,
  }
}

// جلب المدن من Laravel API.
async function fetchCities() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const response = await fetch(API_URL, {
      headers: {
        Accept: 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`)
    }

    const result = await response.json()

    if (!result.success || !Array.isArray(result.data)) {
      throw new Error('Invalid API response format')
    }

    // ربط بيانات API بالترجمات المحلية.
    const apiCities = result.data.map(normalizeCity)

    // الاحتفاظ بالمدن المحلية إذا لم تكن موجودة في API.
    const apiSlugs = new Set(apiCities.map((city) => city.slug))

    const missingLocalCities = localCities
      .filter((city) => !apiSlugs.has(city.slug))
      .map((city) => normalizeCity(city))

    cities.value = [...apiCities, ...missingLocalCities]
  } catch (error) {
    console.error('Error fetching cities:', error)

    // في حال تعذر الاتصال بالخادم، نعرض البيانات المحلية.
    cities.value = localCities.map((city) => normalizeCity(city))

    if (!cities.value.length) {
      errorMessage.value = 'fetch_error'
    }
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchCities()
})

// اختيار اسم المدينة حسب اللغة.
function getCityName(city) {
  return isArabic.value ? city.name || city.nameEn : city.nameEn || city.name
}

// اختيار المنطقة حسب اللغة.
function getCityRegion(city) {
  return isArabic.value ? city.region || city.regionEn : city.regionEn || city.region
}

// اختيار النبذة القصيرة حسب اللغة.
function getCityDescription(city) {
  return isArabic.value
    ? city.shortDescription || city.description || city.shortDescriptionEn
    : city.shortDescriptionEn || city.descriptionEn || city.shortDescription
}

// صورة القسم الرئيسي.
const heroImage = computed(() => cities.value[0]?.image || '')

// البحث والفلترة.
const filteredCities = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  if (!query) return cities.value

  return cities.value.filter((city) => {
    const searchableFields = [
      city.name,
      city.nameEn,
      city.region,
      city.regionEn,
      city.shortDescription,
      city.shortDescriptionEn,
      city.description,
      city.descriptionEn,
    ]

    return searchableFields.filter(Boolean).join(' ').toLowerCase().includes(query)
  })
})

// إضافة وإزالة المفضلة.
function toggleFavorite(id) {
  if (favorites.value.includes(id)) {
    favorites.value = favorites.value.filter((item) => item !== id)
  } else {
    favorites.value.push(id)
  }
}

// إنشاء نبذة قصيرة للبطاقة.
function getShortDescription(description) {
  if (!description) return ''

  const words = description.trim().split(/\s+/)

  return words.length > 18 ? `${words.slice(0, 18).join(' ')}...` : description
}
</script>

<template>
  <div class="min-h-screen bg-[#F8F7F2]" :dir="direction" :lang="locale">
    <MainNavbar />

    <main>
      <!-- Hero Section -->
      <section class="relative overflow-hidden bg-[#174B35]">
        <img
          v-if="heroImage"
          :src="heroImage"
          :alt="translations.heroImageAlt"
          class="absolute inset-0 h-full w-full object-cover opacity-25"
        />

        <div
          class="absolute inset-0 bg-gradient-to-l from-[#102F23]/95 via-[#174B35]/85 to-[#174B35]/55"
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
              class="group flex items-center gap-4 rounded-2xl border border-white/20 bg-white/10 px-5 py-5 text-start shadow-lg backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-white/15"
            >
              <div
                class="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#E5CC91]/15 text-[#E5CC91]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="h-7 w-7"
                >
                  <path d="M3 6.5 9 3l6 3.5L21 3v14.5L15 21l-6-3.5L3 21V6.5Z" />
                  <path d="M9 3v14.5M15 6.5V21" />
                  <circle cx="12" cy="10" r="1.5" />
                </svg>
              </div>

              <div>
                <h3 class="text-lg font-black text-[#E5CC91]">
                  {{ translations.citiesTitle }}
                </h3>

                <p class="mt-1 text-sm text-gray-200">
                  {{ translations.citiesDescription }}
                </p>
              </div>
            </div>

            <div
              class="group flex items-center gap-4 rounded-2xl border border-white/20 bg-white/10 px-5 py-5 text-start shadow-lg backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-white/15"
            >
              <div
                class="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#E5CC91]/15 text-[#E5CC91]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="h-7 w-7"
                >
                  <path d="M3 21h18" />
                  <path d="M5 21V9l7-5 7 5v12" />
                  <path d="M9 21v-6h6v6" />
                  <path d="M9 10h.01M15 10h.01" />
                  <path d="M12 4V2" />
                </svg>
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

      <!-- Cities Content -->
      <section class="mx-auto max-w-7xl px-6 py-16 sm:py-20">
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
            {{
              isLoading
                ? translations.loadingCount
                : `${filteredCities.length} ${translations.resultCount}`
            }}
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

          <h2 class="text-xl font-black text-[#174B35]">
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
          <h2 class="mb-3 text-xl font-black text-[#A72C35]">
            {{ translations.errorTitle }}
          </h2>

          <p class="mb-7 text-sm leading-8 text-gray-500">
            {{ translatedErrorMessage }}
          </p>

          <button
            type="button"
            class="rounded-xl bg-[#176B45] px-7 py-3 font-bold text-white transition hover:bg-[#105437]"
            @click="fetchCities"
          >
            {{ translations.retry }}
          </button>
        </div>

        <!-- Cities Grid -->
        <div
          v-else-if="filteredCities.length"
          class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3"
        >
          <ContentCard
            v-for="city in filteredCities"
            :key="city.id"
            :title="getCityName(city)"
            :description="getShortDescription(getCityDescription(city))"
            :location="getCityRegion(city)"
            :category="translations.cityCategory"
            :image="city.image"
            :link="`/cities/${city.slug}`"
            :is-favorite="favorites.includes(city.id)"
            @toggle-favorite="toggleFavorite(city.id)"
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
        <div class="rounded-3xl bg-[#E8EFEA] px-7 py-10 text-center sm:px-12">
          <h2 class="mb-4 text-2xl font-black text-[#174B35]">
            {{ translations.closingTitle }}
          </h2>

          <p class="mx-auto max-w-2xl leading-8 text-gray-600">
            {{ translations.closingDescription }}
          </p>
        </div>
      </section>
    </main>

    <MainFooter />
  </div>
</template>
