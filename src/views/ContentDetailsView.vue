<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'

import MainNavbar from '../components/layout/MainNavbar.vue'
import MainFooter from '../components/layout/MainFooter.vue'
import ClothingHeritageMap from '../components/maps/ClothingHeritageMap.vue'

import { cities } from '../data/cities.js'
import { landmarks as localLandmarks } from '../data/landmarks.js'
import { foods as localFoods, foodTranslations } from '../data/foods.js'
import { clothing as localClothing } from '../data/clothing.js'

import {
  handicraftLongDescriptions,
  handicraftLongDescriptionsEn,
  handicraftShortDescriptionsEn,
  handicraftNamesEn,
  handicraftImageOverrides,
} from '../data/handicrafts.js'

import { trackPageView } from '../services/analyticsService.js'
import { API_BASE_URL } from '../services/apiConfig.js'

const route = useRoute()
const { locale } = useI18n()

const imageFailed = ref(false)
const apiItems = ref([])
const isLoading = ref(false)
const errorMessage = ref('')
const isClothingMapOpen = ref(false)

const databaseContentSlugs = ref(new Set())

const isArabic = computed(() => locale.value === 'ar')
const direction = computed(() => (isArabic.value ? 'rtl' : 'ltr'))

const API_URLS = {
  cities: `${API_BASE_URL}/cities`,
  landmarks: `${API_BASE_URL}/landmarks`,
  foods: `${API_BASE_URL}/foods`,
  clothing: `${API_BASE_URL}/clothing`,
  handicrafts: `${API_BASE_URL}/handicrafts`,
}

const typeNames = {
  ar: {
    cities: 'المدن الفلسطينية',
    landmarks: 'المعالم التاريخية',
    foods: 'الأكلات الشعبية',
    clothing: 'الملابس التراثية',
    handicrafts: 'الحرف اليدوية',
  },
  en: {
    cities: 'Palestinian Cities',
    landmarks: 'Historical Landmarks',
    foods: 'Traditional Palestinian Cuisine',
    clothing: 'Palestinian Traditional Clothing',
    handicrafts: 'Palestinian Handicrafts',
  },
}

const text = computed(() =>
  isArabic.value
    ? {
        breadcrumb: 'مسار التنقل',
        home: 'الرئيسية',
        discover: 'اكتشف التراث الفلسطيني',
        intro: 'تعرّف على التفاصيل والحكاية التي يحملها هذا الجزء من تراث فلسطين.',
        location: 'الموقع والمنطقة',
        heritageRegion: 'المنطقة التراثية',
        openHeritageMap: 'استكشف الملابس على الخريطة',
        about: 'عن هذا المحتوى',
        aboutCraft: 'عن هذه الحرفة',
        aboutFood: 'عن هذه الأكلة',
        aboutClothing: 'عن هذا الزي التراثي',
        aboutLandmark: 'عن هذا المعلم',
        aboutCity: 'عن هذه المدينة',
        map: 'عرض الموقع على الخريطة',
        fallbackImage: 'اكتشف جمال فلسطين',
        noDescription: 'لا يتوفر وصف تفصيلي لهذا المحتوى حاليًا.',
        closing: 'تراث فلسطين حكاية متوارثة، نحافظ عليها بالتعرّف عليها ونقلها للأجيال القادمة.',
        loading: 'جارٍ تحميل تفاصيل المحتوى...',
        loadError: 'تعذر تحميل البيانات',
        retry: 'إعادة المحاولة',
        notFound: 'المحتوى غير موجود',
        notFoundDescription:
          'عذرًا، لم نتمكن من العثور على المحتوى المطلوب. ربما تم تغيير الرابط أو أن المحتوى غير متوفر.',
        backHome: 'العودة إلى الرئيسية',
        errorMessages: {
          foods: 'تعذر تحميل تفاصيل الأكلة. تأكدي من تشغيل خادم Laravel ثم حاولي مرة أخرى.',
          clothing:
            'تعذر تحميل تفاصيل الملابس التراثية. تأكدي من تشغيل خادم Laravel ثم حاولي مرة أخرى.',
          handicrafts:
            'تعذر تحميل تفاصيل الحرفة اليدوية. تأكدي من تشغيل خادم Laravel ثم حاولي مرة أخرى.',
          landmarks: 'تعذر تحميل تفاصيل المعلم. تأكدي من تشغيل خادم Laravel ثم حاولي مرة أخرى.',
          cities: 'تعذر تحميل تفاصيل المدينة. حاولي تحديث الصفحة مرة أخرى.',
        },
      }
    : {
        breadcrumb: 'Breadcrumb',
        home: 'Home',
        discover: 'Discover Palestinian Heritage',
        intro: 'Explore the details and stories behind this part of Palestinian heritage.',
        location: 'Location',
        heritageRegion: 'Traditional Region',
        openHeritageMap: 'Explore Clothing on the Map',
        about: 'About This Content',
        aboutCraft: 'About This Craft',
        aboutFood: 'About This Dish',
        aboutClothing: 'About This Traditional Outfit',
        aboutLandmark: 'About This Landmark',
        aboutCity: 'About This City',
        map: 'View Location on Map',
        fallbackImage: 'Discover the Beauty of Palestine',
        noDescription: 'No detailed description is currently available.',
        closing:
          'Palestinian heritage is a story passed down through generations. We preserve it by learning about it and sharing it with future generations.',
        loading: 'Loading content details...',
        loadError: 'Unable to Load Data',
        retry: 'Try Again',
        notFound: 'Content Not Found',
        notFoundDescription:
          'Sorry, we could not find the requested content. The link may have changed or the content may be unavailable.',
        backHome: 'Back to Home',
        errorMessages: {
          foods: 'Unable to load the dish details. Make sure Laravel is running, then try again.',
          clothing:
            'Unable to load traditional clothing details. Make sure Laravel is running, then try again.',
          handicrafts:
            'Unable to load handicraft details. Make sure Laravel is running, then try again.',
          landmarks:
            'Unable to load landmark details. Make sure Laravel is running, then try again.',
          cities: 'Unable to load city details. Please refresh the page and try again.',
        },
      },
)

const HIDDEN_HANDICRAFT_SLUG = 'embroidered-textiles'

const isLandmarks = computed(() => route.params.type === 'landmarks')
const isFoods = computed(() => route.params.type === 'foods')
const isClothing = computed(() => route.params.type === 'clothing')
const isHandicrafts = computed(() => route.params.type === 'handicrafts')

const isApiContent = computed(() => Boolean(API_URLS[route.params.type]))

function openClothingMap() {
  if (!isClothing.value || !apiItems.value.length) return

  isClothingMapOpen.value = true
}

function closeClothingMap() {
  isClothingMapOpen.value = false
}

function getExtraData(value) {
  if (!value) return {}

  if (typeof value === 'object' && !Array.isArray(value)) return value

  try {
    const parsed = JSON.parse(value)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function getLocalLandmark(slug) {
  return localLandmarks.find((landmark) => landmark.slug === slug) || {}
}

function getLocalFood(slug) {
  return localFoods.find((food) => food.slug === slug) || {}
}

function getLocalClothing(slug) {
  return localClothing.find((item) => item.slug === slug) || {}
}

function normalizeLandmark(item) {
  const extraData = getExtraData(item.extra_data)
  const local = getLocalLandmark(item.slug)

  return {
    id: item.id ?? local.id,
    name: item.title_ar || item.name || local.name || item.title_en || '',
    nameEn: item.title_en || item.nameEn || local.nameEn || '',
    slug: item.slug || '',
    city: item.city?.name_ar || extraData.city_name || item.city || local.city || 'فلسطين',
    cityEn: item.city?.name_en || extraData.city_name_en || item.cityEn || local.cityEn || '',
    category: extraData.category || item.category || local.category || 'معلم تاريخي',
    categoryEn: extraData.category_en || item.categoryEn || local.categoryEn || '',
    shortDescription: item.short_description || local.description || '',
    shortDescriptionEn:
      extraData.short_description_en || item.short_description_en || local.shortDescriptionEn || '',
    fullDescription: local.fullDescription || item.description || '',
    descriptionEn: extraData.description_en || item.description_en || local.descriptionEn || '',
    image: item.image || local.image || '',
    featured: extraData.featured ?? item.featured ?? local.featured ?? false,
    imageCredit: extraData.imageCredit || item.imageCredit || local.imageCredit || '',
    imageLicense: extraData.imageLicense || item.imageLicense || local.imageLicense || '',
    imageSource: extraData.imageSource || item.imageSource || local.imageSource || '',
  }
}

function normalizeFood(item) {
  const extraData = getExtraData(item.extra_data)
  const local = getLocalFood(item.slug)
  const translation = foodTranslations[item.slug] || {}

  return {
    id: item.id,
    name: item.title_ar || local.name || item.title_en || translation.nameEn || '',
    nameEn: item.title_en || translation.nameEn || local.nameEn || '',
    slug: item.slug || '',
    region: extraData.region || local.region || 'فلسطين',
    regionEn: extraData.region_en || translation.regionEn || local.regionEn || '',
    category: extraData.category || local.category || 'أكلة شعبية',
    categoryEn: extraData.category_en || translation.categoryEn || local.categoryEn || '',
    description: local.description || item.description || '',
    descriptionEn:
      extraData.description_en ||
      extraData.descriptionEn ||
      item.description_en ||
      translation.descriptionEn ||
      local.descriptionEn ||
      '',
    shortDescription: item.short_description || local.shortDescription || '',
    shortDescriptionEn:
      extraData.short_description_en ||
      extraData.shortDescriptionEn ||
      item.short_description_en ||
      translation.shortDescriptionEn ||
      local.shortDescriptionEn ||
      '',
    image: item.image || local.image || '',
    featured: extraData.featured ?? local.featured ?? false,
    imageSource: extraData.imageSource || local.imageSource || '',
  }
}

function normalizeClothing(item) {
  const extraData = getExtraData(item.extra_data)
  const local = getLocalClothing(item.slug)

  return {
    id: item.id ?? local.id,
    name: item.title_ar || local.name || item.title_en || '',
    nameEn: item.title_en || local.nameEn || '',
    slug: item.slug || local.slug || '',
    region: extraData.region || local.region || 'فلسطين',
    regionEn: extraData.region_en || local.regionEn || '',
    category: extraData.category || local.category || 'ملابس تراثية',
    categoryEn: extraData.category_en || local.categoryEn || '',
    description: item.description || local.description || '',
    descriptionEn: extraData.description_en || item.description_en || local.descriptionEn || '',
    shortDescription: item.short_description || local.shortDescription || '',
    shortDescriptionEn:
      extraData.short_description_en || item.short_description_en || local.shortDescriptionEn || '',
    image: item.image || local.image || '',
    featured: extraData.featured ?? local.featured ?? false,
    imageSource: extraData.imageSource || local.imageSource || '',
  }
}

function normalizeHandicraft(item) {
  const extraData = getExtraData(item.extra_data)
  const name = item.title_ar || item.title_en || ''
  const slug = item.slug || ''

  return {
    id: item.id,
    name,
    nameEn: item.title_en || handicraftNamesEn[slug] || '',
    slug,
    region: extraData.region || 'فلسطين',
    regionEn: extraData.region_en || '',
    category: slug === 'palestinian-embroidery' ? 'تطريز يدوي' : extraData.category || 'حرفة يدوية',
    categoryEn: extraData.category_en || '',
    description: handicraftLongDescriptions[slug] || item.description || '',
    descriptionEn: handicraftLongDescriptionsEn[slug] || item.description_en || '',
    shortDescription: item.short_description || '',
    shortDescriptionEn: handicraftShortDescriptionsEn[slug] || item.short_description_en || '',
    image: handicraftImageOverrides[name] || item.image || '',
    featured: extraData.featured ?? false,
  }
}

function getLocalLandmarkItems() {
  return localLandmarks.map((landmark) => normalizeLandmark(landmark))
}

// توحيد شكل بيانات المدينة القادمة من API مع شكل البيانات المحلية
function normalizeCity(item) {
  const slug = String(item.slug || route.params.slug || '')
    .trim()
    .toLowerCase()

  const local =
    cities.find(
      (city) =>
        String(city.slug || '')
          .trim()
          .toLowerCase() === slug,
    ) || {}

  return {
    id: item.id ?? local.id,
    name: item.name_ar || item.title_ar || local.name || '',
    nameEn: item.name_en || item.title_en || local.nameEn || '',
    slug,
    region: item.region || local.region || '',
    regionEn: item.region_en || local.regionEn || '',
    location: item.location || local.location || '',
    locationEn: item.location_en || local.locationEn || '',
    shortDescription: item.short_description || local.shortDescription || item.description || '',
    shortDescriptionEn:
      item.short_description_en || local.shortDescriptionEn || item.description_en || '',
    description: item.description || local.description || '',
    descriptionEn: item.description_en || local.descriptionEn || '',
    image: item.image || local.image || '',
    mapUrl: item.map_url || local.mapUrl || '',
    featured: item.featured ?? local.featured ?? false,
  }
}

async function fetchApiContent() {
  const type = route.params.type
  const requestedSlug = String(route.params.slug || '')
    .trim()
    .toLowerCase()

  // المدن لها endpoint خاص بالتفاصيل باستخدام slug
  // أما بقية أنواع المحتوى فتستخدم endpoints القوائم الحالية
  const apiUrl =
    type === 'cities' ? `${API_URLS.cities}/${encodeURIComponent(requestedSlug)}` : API_URLS[type]

  if (!apiUrl) return

  isLoading.value = true
  errorMessage.value = ''
  apiItems.value = []
  databaseContentSlugs.value = new Set()
  isClothingMapOpen.value = false

  try {
    const response = await fetch(apiUrl, {
      headers: {
        Accept: 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`)
    }

    const result = await response.json()

    if (!result.success) {
      throw new Error(result.message || 'Invalid API response')
    }

    // استجابة تفاصيل المدينة كائن واحد، وليست مصفوفة
    if (type === 'cities') {
      const city = result.data

      if (!city || Array.isArray(city) || typeof city !== 'object') {
        throw new Error('Invalid city API response: city data is missing')
      }

      if (city.status !== 'published') {
        throw new Error(`City is not published: ${city.status}`)
      }

      const normalizedCity = normalizeCity(city)

      if (normalizedCity.slug !== requestedSlug) {
        throw new Error(
          `City slug mismatch. Requested: ${requestedSlug}, Received: ${normalizedCity.slug}`,
        )
      }

      apiItems.value = [normalizedCity]
      databaseContentSlugs.value = new Set([normalizedCity.slug])

      return
    }

    if (!Array.isArray(result.data)) {
      throw new Error('Invalid API response')
    }

    const publishedItems = result.data.filter(
      (item) =>
        item.status === 'published' &&
        !(type === 'handicrafts' && item.slug === HIDDEN_HANDICRAFT_SLUG),
    )

    databaseContentSlugs.value = new Set(publishedItems.map((item) => item.slug))

    if (type === 'landmarks') {
      const normalizedApiItems = publishedItems.map(normalizeLandmark)
      const apiSlugs = new Set(normalizedApiItems.map((item) => item.slug))
      const missingLocalItems = getLocalLandmarkItems().filter((item) => !apiSlugs.has(item.slug))

      apiItems.value = [...normalizedApiItems, ...missingLocalItems]
    } else if (type === 'foods') {
      apiItems.value = publishedItems.map(normalizeFood)
    } else if (type === 'clothing') {
      apiItems.value = publishedItems.map(normalizeClothing)
    } else if (type === 'handicrafts') {
      apiItems.value = publishedItems.map(normalizeHandicraft)
    }
  } catch (error) {
    console.error(`Error fetching ${type}:`, error)

    if (type === 'landmarks') {
      apiItems.value = getLocalLandmarkItems()
      errorMessage.value = ''
    } else if (type === 'cities') {
      const localCity = cities.find(
        (city) =>
          String(city.slug || '')
            .trim()
            .toLowerCase() === requestedSlug,
      )

      apiItems.value = localCity ? [normalizeCity(localCity)] : []
      errorMessage.value = localCity ? '' : text.value.errorMessages.cities
    } else {
      errorMessage.value =
        text.value.errorMessages[type] || 'Unable to load data. Please try again.'
    }
  } finally {
    isLoading.value = false
  }
}

const currentItem = computed(() => {
  const type = route.params.type
  const slug = String(route.params.slug || '')
    .trim()
    .toLowerCase()
  const items = isApiContent.value ? apiItems.value : type === 'cities' ? cities : []

  const item = items.find(
    (entry) =>
      String(entry.slug || '')
        .trim()
        .toLowerCase() === slug,
  )

  if (!item) return null

  if (isArabic.value) {
    if (type === 'landmarks') {
      return {
        ...item,
        description: item.fullDescription || item.description || '',
      }
    }

    return item
  }

  return {
    ...item,
    name: item.nameEn || item.title_en || item.name || '',
    description:
      type === 'landmarks'
        ? item.descriptionEn || item.fullDescription || ''
        : item.descriptionEn || (type === 'handicrafts' ? '' : item.description) || '',
    shortDescription: item.shortDescriptionEn || item.shortDescription || '',
    category: item.categoryEn || item.category || '',
    region: item.regionEn || item.region || '',
    city: item.cityEn || item.city || '',
    location: item.locationEn || item.location || '',
  }
})

const currentTypeName = computed(() => {
  return typeNames[locale.value]?.[route.params.type] || 'Discover Palestine'
})

const isCity = computed(() => route.params.type === 'cities')

const currentLocation = computed(() => {
  return (
    currentItem.value?.location ||
    currentItem.value?.region ||
    currentItem.value?.city ||
    (isArabic.value ? 'فلسطين' : 'Palestine')
  )
})

const currentMapUrl = computed(() => {
  if (!isCity.value) return ''
  return currentItem.value?.mapUrl || ''
})

const aboutTitle = computed(() => {
  if (isHandicrafts.value) return text.value.aboutCraft
  if (isFoods.value) return text.value.aboutFood
  if (isClothing.value) return text.value.aboutClothing
  if (isLandmarks.value) return text.value.aboutLandmark
  return text.value.aboutCity
})

// إعادة جلب البيانات عند تغيير نوع المحتوى أو slug
watch(
  () => [route.params.type, route.params.slug],
  ([newType]) => {
    imageFailed.value = false
    isClothingMapOpen.value = false

    if (API_URLS[newType]) {
      fetchApiContent()
    } else {
      apiItems.value = []
      databaseContentSlugs.value = new Set()
      isLoading.value = false
      errorMessage.value = ''
    }
  },
  { immediate: true },
)

watch(
  () => route.params.slug,
  () => {
    imageFailed.value = false
    isClothingMapOpen.value = false
  },
)

const analyticsTypeMap = {
  cities: 'city',
  landmarks: 'landmark',
  foods: 'food',
  clothing: 'clothing',
  handicrafts: 'handicraft',
}

let activeAnalyticsRouteKey = ''
let analyticsTrackedForCurrentRoute = false

watch(
  () => [route.params.type, route.params.slug, isLoading.value, currentItem.value?.slug],
  ([type, slug, loading, itemSlug]) => {
    if (!type || !slug) return

    const routeKey = `${type}:${slug}`

    if (routeKey !== activeAnalyticsRouteKey) {
      activeAnalyticsRouteKey = routeKey
      analyticsTrackedForCurrentRoute = false
    }

    if (analyticsTrackedForCurrentRoute || loading) return

    if (!currentItem.value || itemSlug !== slug) return

    const pageType = analyticsTypeMap[type]

    if (!pageType) return

    if (type !== 'cities' && !databaseContentSlugs.value.has(slug)) return

    analyticsTrackedForCurrentRoute = true

    trackPageView(pageType, slug)
  },
  { immediate: true },
)
</script>

<template>
  <div class="min-h-screen bg-[#F8F7F2]" :dir="direction">
    <MainNavbar />

    <main class="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:py-14">
      <div v-if="currentItem">
        <nav
          :aria-label="text.breadcrumb"
          class="mb-8 flex flex-wrap items-center gap-3 text-sm text-gray-500"
        >
          <RouterLink to="/" class="transition hover:text-[#176B45]">
            {{ text.home }}
          </RouterLink>

          <span class="text-gray-300">/</span>

          <RouterLink :to="`/${route.params.type}`" class="transition hover:text-[#176B45]">
            {{ currentTypeName }}
          </RouterLink>

          <span class="text-gray-300">/</span>

          <span class="font-bold text-[#176B45]">
            {{ currentItem.name }}
          </span>
        </nav>

        <div class="mb-9">
          <span class="mb-3 inline-block text-sm font-bold text-[#A72C35]">
            {{ text.discover }}
          </span>

          <h1 class="text-3xl font-black leading-relaxed text-[#174B35] sm:text-4xl">
            {{ currentItem.name }}
          </h1>

          <p class="mt-3 text-sm leading-7 text-gray-500">
            {{ text.intro }}
          </p>
        </div>

        <section class="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
          <div class="grid grid-cols-1 lg:grid-cols-2">
            <div
              class="relative min-h-[320px] overflow-hidden bg-[#E8EFEA] sm:min-h-[450px] lg:min-h-[580px]"
            >
              <img
                v-if="currentItem.image && !imageFailed"
                :src="currentItem.image"
                :alt="currentItem.name"
                loading="eager"
                class="absolute inset-0 h-full w-full object-cover transition duration-700 hover:scale-105"
                @error="imageFailed = true"
              />

              <div
                v-else
                class="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-[#E8EFEA] to-[#D5E4D9] text-[#176B45]"
              >
                <span class="text-7xl">✦</span>
                <span class="font-bold">{{ text.fallbackImage }}</span>
              </div>

              <div
                class="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10"
              ></div>

              <div
                class="absolute bottom-6 start-6 rounded-full border border-white/30 bg-black/30 px-5 py-2 text-sm font-bold text-white backdrop-blur-md"
              >
                {{ currentTypeName }}
              </div>
            </div>

            <div class="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
              <div class="mb-7">
                <span
                  class="inline-flex items-center gap-2 rounded-full bg-[#E8F1EA] px-5 py-2.5 text-sm font-bold text-[#176B45]"
                >
                  <span class="h-2 w-2 rounded-full bg-[#176B45]"></span>
                  {{ currentItem.category || currentTypeName }}
                </span>
              </div>

              <h2 class="mb-6 text-3xl font-black leading-relaxed text-[#174B35] sm:text-4xl">
                {{ currentItem.name }}
              </h2>

              <template v-if="isCity">
                <div class="mb-5 flex items-center gap-4 rounded-2xl bg-[#F8F7F2] p-4">
                  <div
                    class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E2EDE4] text-xl"
                  >
                    📍
                  </div>

                  <div>
                    <span class="mb-1 block text-xs font-semibold text-gray-400">
                      {{ text.location }}
                    </span>

                    <span class="font-bold text-[#174B35]">
                      {{ currentLocation }}
                    </span>
                  </div>
                </div>

                <a
                  v-if="currentMapUrl"
                  :href="currentMapUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="mb-8 inline-flex w-fit items-center justify-center gap-3 rounded-xl border border-[#176B45] px-6 py-3 font-bold text-[#176B45] transition duration-300 hover:bg-[#176B45] hover:text-white"
                >
                  <span>{{ text.map }}</span>
                  <span>📍</span>
                </a>
              </template>

              <div
                v-else-if="isLandmarks || isClothing || isFoods || isHandicrafts"
                class="mb-5 flex items-center gap-4 rounded-2xl bg-[#F8F7F2] p-4"
                :class="isClothing ? 'cursor-pointer transition hover:bg-[#E8F1EA]' : ''"
                :role="isClothing ? 'button' : undefined"
                :tabindex="isClothing ? 0 : undefined"
                @click="isClothing && openClothingMap()"
                @keydown.enter="isClothing && openClothingMap()"
                @keydown.space.prevent="isClothing && openClothingMap()"
              >
                <div
                  class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E2EDE4] text-xl"
                >
                  📍
                </div>

                <div class="min-w-0 flex-1">
                  <span class="mb-1 block text-xs font-semibold text-gray-400">
                    {{ isClothing ? text.heritageRegion : text.location }}
                  </span>

                  <span class="font-bold text-[#174B35]">
                    {{
                      currentItem.city || currentItem.region || (isArabic ? 'فلسطين' : 'Palestine')
                    }}
                  </span>

                  <span
                    v-if="isClothing"
                    class="mt-2 flex items-center gap-2 text-xs font-bold text-[#176B45]"
                  >
                    {{ text.openHeritageMap }}
                    <span>{{ isArabic ? '←' : '→' }}</span>
                  </span>
                </div>
              </div>

              <div class="mb-7 h-px bg-gray-100"></div>

              <div class="mb-10">
                <h3 class="mb-4 text-lg font-extrabold text-[#174B35]">
                  {{ aboutTitle }}
                </h3>

                <p class="whitespace-pre-line text-base leading-9 text-gray-600">
                  {{ currentItem.description || text.noDescription }}
                </p>
              </div>

              <div class="mt-auto">
                <RouterLink
                  :to="`/${route.params.type}`"
                  class="inline-flex items-center justify-center gap-3 rounded-xl bg-[#176B45] px-7 py-4 font-bold text-white shadow-sm transition duration-300 hover:-translate-y-1 hover:bg-[#105437] hover:shadow-lg"
                >
                  <span>
                    {{ isArabic ? 'العودة إلى' : 'Back to' }}
                    {{ currentTypeName }}
                  </span>
                  <span>{{ isArabic ? '←' : '→' }}</span>
                </RouterLink>
              </div>
            </div>
          </div>
        </section>

        <div class="mt-10 rounded-2xl border border-[#E5E9DF] bg-[#EFF3EB] p-6 text-center">
          <p class="font-bold leading-8 text-[#174B35]">
            {{ text.closing }}
          </p>
        </div>
      </div>

      <div
        v-else-if="isApiContent && isLoading"
        class="rounded-3xl border border-gray-100 bg-white px-6 py-24 text-center shadow-sm"
      >
        <div
          class="mx-auto mb-6 h-12 w-12 animate-spin rounded-full border-4 border-[#E8EFEA] border-t-[#176B45]"
        ></div>

        <h2 class="text-xl font-bold text-[#174B35]">
          {{ text.loading }}
        </h2>
      </div>

      <div
        v-else-if="isApiContent && errorMessage"
        class="rounded-3xl border border-gray-100 bg-white px-6 py-24 text-center shadow-sm"
      >
        <h2 class="mb-4 text-2xl font-black text-[#174B35]">
          {{ text.loadError }}
        </h2>

        <p class="mb-8 text-gray-500">
          {{ errorMessage }}
        </p>

        <button
          type="button"
          @click="fetchApiContent"
          class="rounded-xl bg-[#176B45] px-8 py-4 font-bold text-white transition hover:bg-[#105437]"
        >
          {{ text.retry }}
        </button>
      </div>

      <div
        v-else
        class="rounded-3xl border border-gray-100 bg-white px-6 py-24 text-center shadow-sm"
      >
        <div
          class="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[#E8EFEA] text-5xl text-[#176B45]"
        >
          ✦
        </div>

        <h1 class="mb-4 text-3xl font-black text-[#174B35]">
          {{ text.notFound }}
        </h1>

        <p class="mb-9 leading-8 text-gray-500">
          {{ text.notFoundDescription }}
        </p>

        <RouterLink
          to="/"
          class="inline-flex items-center gap-3 rounded-xl bg-[#176B45] px-8 py-4 font-bold text-white transition hover:bg-[#105437]"
        >
          {{ text.backHome }}
          <span>{{ isArabic ? '←' : '→' }}</span>
        </RouterLink>
      </div>
    </main>

    <MainFooter />

    <ClothingHeritageMap v-if="isClothingMapOpen" :items="apiItems" @close="closeClothingMap" />
  </div>
</template>
