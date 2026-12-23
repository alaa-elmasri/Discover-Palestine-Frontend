<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

import { Utensils, Leaf } from 'lucide-vue-next'

import MainNavbar from '../components/layout/MainNavbar.vue'
import MainFooter from '../components/layout/MainFooter.vue'
import ContentCard from '../components/common/ContentCard.vue'
import SearchBar from '../components/common/SearchBar.vue'

import { foods as localFoods, foodTranslations } from '../data/foods.js'

const { locale } = useI18n()

const isArabic = computed(() => locale.value === 'ar')
const direction = computed(() => (isArabic.value ? 'rtl' : 'ltr'))

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(
  /\/+$/,
  '',
)

const API_URL = `${API_BASE_URL}/foods`

const foods = ref([])
const searchQuery = ref('')
const favorites = ref([])

const loading = ref(true)
const errorMessage = ref('')

const translations = computed(() => ({
  heroBadge: isArabic.value
    ? 'من المطبخ الفلسطيني الأصيل'
    : 'From the Heart of Palestinian Cuisine',

  heroTitle: isArabic.value ? 'الأكلات الشعبية الفلسطينية' : 'Traditional Palestinian Cuisine',

  heroDescription: isArabic.value
    ? 'تعرّف على نكهات فلسطين وأطباقها التقليدية، واكتشف وصفات توارثتها الأجيال وحملت معها حكايات البيوت والقرى والمدن الفلسطينية.'
    : 'Discover the flavors and traditional dishes of Palestine. Explore recipes passed down through generations, carrying the stories of Palestinian homes, villages, and cities.',

  foodsTitle: isArabic.value ? 'الأكلات الشعبية' : 'Traditional Palestinian Dishes',

  foodsDescription: isArabic.value
    ? 'نكهات أصيلة من المطبخ الفلسطيني'
    : 'Authentic flavors of Palestinian cuisine',

  identityTitle: isArabic.value ? 'نكهة وهوية' : 'Flavor & Identity',

  identityDescription: isArabic.value
    ? 'وصفات وحكايات متوارثة'
    : 'Recipes and stories passed down through generations',

  sectionLabel: isArabic.value
    ? 'حكايات من المائدة الفلسطينية'
    : 'Stories from the Palestinian Table',

  sectionTitle: isArabic.value
    ? 'اكتشف مذاقاتنا الأصيلة'
    : 'Discover Authentic Palestinian Flavors',

  sectionDescription: isArabic.value
    ? 'أطباق شعبية تعبّر عن تنوع المطبخ الفلسطيني وغناه.'
    : 'Traditional dishes that reflect the diversity and richness of Palestinian cuisine.',

  resultCount: isArabic.value ? 'نتيجة' : 'results',

  searchTitle: isArabic.value ? 'ابحث عن أكلة فلسطينية' : 'Search Palestinian Dishes',

  searchPlaceholder: isArabic.value
    ? 'اكتب اسم الأكلة أو المنطقة أو نوع الطبق...'
    : 'Search by dish name, region, or food category...',

  loadingTitle: isArabic.value ? 'جارٍ تحميل الأكلات...' : 'Loading Traditional Dishes...',

  loadingDescription: isArabic.value
    ? 'يرجى الانتظار حتى يتم جلب الأكلات من قاعدة البيانات.'
    : 'Please wait while we retrieve the dishes from the database.',

  errorTitle: isArabic.value ? 'تعذر تحميل الأكلات' : 'Unable to Load Dishes',

  errorDescription: isArabic.value
    ? 'حدث خطأ أثناء تحميل الأكلات. يرجى التأكد من تشغيل الخادم والمحاولة مرة أخرى.'
    : 'An error occurred while loading the dishes. Make sure the server is running and try again.',

  retry: isArabic.value ? 'إعادة المحاولة' : 'Try Again',

  emptyTitle: isArabic.value ? 'لم يتم العثور على نتائج' : 'No Results Found',

  emptyDescription: isArabic.value
    ? 'لم نعثر على أكلة تطابق بحثك. جرّب كتابة اسم أكلة أخرى.'
    : 'No dishes match your search. Try searching for another dish.',

  showAll: isArabic.value ? 'عرض جميع الأكلات' : 'View All Dishes',

  closingTitle: isArabic.value
    ? 'من أرضنا تبدأ الحكاية، ومن مائدتنا تُروى'
    : 'Our Land Begins the Story, Our Table Tells It',

  closingDescription: isArabic.value
    ? 'المطبخ الفلسطيني جزء أصيل من هويتنا الثقافية، وكل طبق يحمل مذاق الأرض وذكريات العائلة ودفء التراث.'
    : 'Palestinian cuisine is an integral part of our cultural identity. Every dish carries the flavors of the land, family memories, and the warmth of heritage.',

  heroImageAlt: isArabic.value ? 'طبق من المطبخ الفلسطيني' : 'A traditional Palestinian dish',
}))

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
      console.warn('Invalid food extra_data:', value)
      return {}
    }
  }

  return {}
}

function getLocalFood(slug) {
  return localFoods.find((food) => food.slug === slug) || {}
}

function getFirstValue(...values) {
  return values.find((value) => value !== null && value !== undefined && value !== '')
}

function normalizeFood(food) {
  const extraData = parseExtraData(food.extra_data)
  const local = getLocalFood(food.slug)
  const translation = foodTranslations[food.slug] || {}

  return {
    id: food.id,

    name: getFirstValue(food.title_ar, local.name, food.title_en, translation.nameEn, ''),

    nameEn: getFirstValue(food.title_en, extraData.name_en, translation.nameEn, local.nameEn, ''),

    slug: food.slug || '',

    region: getFirstValue(extraData.region, food.region, local.region, 'فلسطين'),

    regionEn: getFirstValue(
      extraData.region_en,
      extraData.regionEn,
      translation.regionEn,
      local.regionEn,
      '',
    ),

    category: getFirstValue(extraData.category, food.category, local.category, 'أكلة شعبية'),

    categoryEn: getFirstValue(
      extraData.category_en,
      extraData.categoryEn,
      translation.categoryEn,
      local.categoryEn,
      '',
    ),

    shortDescription: getFirstValue(
      food.short_description,
      extraData.short_description,
      local.shortDescription,
      '',
    ),

    shortDescriptionEn: getFirstValue(
      extraData.short_description_en,
      extraData.shortDescriptionEn,
      translation.shortDescriptionEn,
      local.shortDescriptionEn,
      '',
    ),

    description: getFirstValue(food.description, extraData.description, local.description, ''),

    descriptionEn: getFirstValue(
      extraData.description_en,
      extraData.descriptionEn,
      food.description_en,
      translation.descriptionEn,
      local.descriptionEn,
      '',
    ),

    image: getFirstValue(food.image, extraData.image, local.image, ''),

    featured: Boolean(extraData.featured ?? local.featured ?? false),
  }
}

async function fetchFoods() {
  loading.value = true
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

    foods.value = result.data.map(normalizeFood)
  } catch (error) {
    console.error('Foods API Error:', error)
    errorMessage.value = 'fetch_error'
  } finally {
    loading.value = false
  }
}

function getFoodName(food) {
  if (isArabic.value) {
    return food.name || food.nameEn
  }

  return food.nameEn || food.name
}

function getFoodRegion(food) {
  if (isArabic.value) {
    return food.region || food.regionEn
  }

  return food.regionEn || food.region
}

function getFoodCategory(food) {
  if (isArabic.value) {
    return food.category || food.categoryEn
  }

  return food.categoryEn || food.category
}

function getFoodDescription(food) {
  if (isArabic.value) {
    return (
      food.shortDescription || food.shortDescriptionEn || food.description || food.descriptionEn
    )
  }

  return food.shortDescriptionEn || food.shortDescription || food.descriptionEn || food.description
}

const filteredFoods = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  if (!query) return foods.value

  return foods.value.filter((food) => {
    const searchText = [
      food.name,
      food.nameEn,
      food.slug,
      food.region,
      food.regionEn,
      food.category,
      food.categoryEn,
      food.shortDescription,
      food.shortDescriptionEn,
      food.description,
      food.descriptionEn,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return searchText.includes(query)
  })
})

function toggleFavorite(id) {
  if (favorites.value.includes(id)) {
    favorites.value = favorites.value.filter((item) => item !== id)
  } else {
    favorites.value.push(id)
  }
}

onMounted(() => {
  fetchFoods()
})
</script>

<template>
  <div class="min-h-screen bg-[#F8F7F2]" :dir="direction" :lang="locale">
    <MainNavbar />

    <main>
      <section class="relative overflow-hidden bg-[#3B3426]">
        <img
          v-if="foods[0]?.image"
          :src="foods[0].image"
          :alt="translations.heroImageAlt"
          class="absolute inset-0 h-full w-full object-cover opacity-30"
        />

        <div
          class="absolute inset-0 bg-gradient-to-l from-[#29251C]/95 via-[#3B3426]/85 to-[#3B3426]/50"
        ></div>

        <div class="relative mx-auto max-w-7xl px-6 py-20 text-center sm:py-24">
          <span
            class="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-bold text-[#E6CD91] backdrop-blur-sm"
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

          <div class="mx-auto mt-10 grid max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
            <div
              class="flex items-center gap-4 rounded-2xl border border-white/20 bg-white/10 px-5 py-5 text-start shadow-lg backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-white/15"
            >
              <div
                class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6CD91]/15 text-[#E6CD91]"
              >
                <Utensils :size="20" :stroke-width="1.8" />
              </div>

              <div>
                <h3 class="text-lg font-black text-[#E6CD91]">
                  {{ translations.foodsTitle }}
                </h3>

                <p class="mt-1 text-sm text-gray-200">
                  {{ translations.foodsDescription }}
                </p>
              </div>
            </div>

            <div
              class="flex items-center gap-4 rounded-2xl border border-white/20 bg-white/10 px-5 py-5 text-start shadow-lg backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-white/15"
            >
              <div
                class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6CD91]/15 text-[#E6CD91]"
              >
                <Leaf :size="20" :stroke-width="1.8" />
              </div>

              <div>
                <h3 class="text-lg font-black text-[#E6CD91]">
                  {{ translations.identityTitle }}
                </h3>

                <p class="mt-1 text-sm text-gray-200">
                  {{ translations.identityDescription }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div
          class="absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-l from-[#176B45] via-[#D6B56D] to-[#A72C35]"
        ></div>
      </section>

      <section class="mx-auto max-w-7xl px-6 py-16 sm:py-20">
        <div class="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span class="mb-3 block text-sm font-bold text-[#A77B35]">
              {{ translations.sectionLabel }}
            </span>

            <h2 class="text-3xl font-black text-[#174B35]">
              {{ translations.sectionTitle }}
            </h2>

            <p class="mt-3 leading-8 text-gray-500">
              {{ translations.sectionDescription }}
            </p>
          </div>

          <span class="w-fit rounded-xl bg-[#F3EBD9] px-5 py-3 text-sm font-bold text-[#8B682D]">
            {{ filteredFoods.length }} {{ translations.resultCount }}
          </span>
        </div>

        <div class="mb-12 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
          <div class="mb-3 flex items-center gap-2">
            <span class="text-xl text-[#176B45]">⌕</span>

            <h3 class="font-bold text-[#174B35]">
              {{ translations.searchTitle }}
            </h3>
          </div>

          <SearchBar :placeholder="translations.searchPlaceholder" @search="searchQuery = $event" />
        </div>

        <div
          v-if="loading"
          class="rounded-3xl border border-gray-100 bg-white px-6 py-20 text-center shadow-sm"
        >
          <div
            class="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-[#E6CD91] border-t-[#176B45]"
          ></div>

          <h2 class="text-xl font-black text-[#174B35]">
            {{ translations.loadingTitle }}
          </h2>

          <p class="mt-3 text-sm text-gray-500">
            {{ translations.loadingDescription }}
          </p>
        </div>

        <div
          v-else-if="errorMessage"
          class="rounded-3xl border border-red-100 bg-white px-6 py-16 text-center shadow-sm"
        >
          <h2 class="mb-3 text-2xl font-black text-red-700">
            {{ translations.errorTitle }}
          </h2>

          <p class="mb-7 text-sm leading-8 text-gray-500">
            {{ translations.errorDescription }}
          </p>

          <button
            type="button"
            class="rounded-xl bg-[#176B45] px-7 py-3 font-bold text-white transition hover:bg-[#105437]"
            @click="fetchFoods"
          >
            {{ translations.retry }}
          </button>
        </div>

        <div
          v-else-if="filteredFoods.length"
          class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3"
        >
          <ContentCard
            v-for="food in filteredFoods"
            :key="food.id"
            :title="getFoodName(food)"
            :description="getFoodDescription(food)"
            :location="getFoodRegion(food)"
            :category="getFoodCategory(food)"
            :image="food.image"
            :link="`/foods/${food.slug}`"
            :is-favorite="favorites.includes(food.id)"
            @toggle-favorite="toggleFavorite(food.id)"
          />
        </div>

        <div
          v-else
          class="rounded-3xl border border-gray-100 bg-white px-6 py-20 text-center shadow-sm"
        >
          <div
            class="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#F3EBD9] text-4xl text-[#A77B35]"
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

      <section class="mx-auto max-w-7xl px-6 pb-16">
        <div class="rounded-3xl bg-[#3B3426] px-7 py-10 text-center sm:px-12">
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
