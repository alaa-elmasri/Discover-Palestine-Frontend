<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Shirt, Palette } from 'lucide-vue-next'

import MainNavbar from '../components/layout/MainNavbar.vue'
import MainFooter from '../components/layout/MainFooter.vue'
import ContentCard from '../components/common/ContentCard.vue'
import SearchBar from '../components/common/SearchBar.vue'
import { clothing as localClothing } from '../data/clothing.js'
import { API_BASE_URL } from '../services/apiConfig.js'

const { t, locale } = useI18n()

const API_URL = `${API_BASE_URL}/clothing`

const isArabic = computed(() => locale.value === 'ar')
const direction = computed(() => (isArabic.value ? 'rtl' : 'ltr'))

const searchQuery = ref('')
const favorites = ref([])
const clothing = ref([])
const loading = ref(true)
const errorMessage = ref('')

function parseExtraData(extraData) {
  if (!extraData) return {}

  if (typeof extraData === 'object') {
    return extraData
  }

  if (typeof extraData === 'string') {
    try {
      return JSON.parse(extraData)
    } catch {
      return {}
    }
  }

  return {}
}

// البحث عن بيانات القطعة المحلية باستخدام slug
function getLocalClothing(slug) {
  if (!slug) return null

  return localClothing.find((item) => item.slug === slug) || null
}

function normalizeClothing(item) {
  const extraData = parseExtraData(item.extra_data)
  const localItem = getLocalClothing(item.slug)

  // الاسم
  const nameAr = item.title_ar || localItem?.name || ''
  const nameEn = item.title_en || localItem?.nameEn || ''

  // التصنيف
  const categoryAr =
    extraData.category_ar || extraData.category || localItem?.category || 'ملابس تراثية'

  const categoryEn = extraData.category_en || item.category_en || localItem?.categoryEn || ''

  // المنطقة
  const regionAr = extraData.region_ar || extraData.region || localItem?.region || 'فلسطين'

  const regionEn = extraData.region_en || item.region_en || localItem?.regionEn || ''

  // النبذة المختصرة
  const shortDescriptionAr =
    item.short_description_ar ||
    item.short_description ||
    item.description_ar ||
    item.description ||
    localItem?.shortDescription ||
    ''

  const shortDescriptionEn =
    item.short_description_en ||
    extraData.short_description_en ||
    localItem?.shortDescriptionEn ||
    ''

  // الوصف الكامل
  const descriptionAr = item.description_ar || item.description || localItem?.description || ''

  const descriptionEn =
    item.description_en || extraData.description_en || localItem?.descriptionEn || ''

  return {
    id: item.id,
    name: isArabic.value ? nameAr || nameEn : nameEn || nameAr,
    nameAr,
    nameEn,
    slug: item.slug || localItem?.slug || '',
    category: isArabic.value ? categoryAr || categoryEn : categoryEn || categoryAr,
    categoryAr,
    categoryEn,
    region: isArabic.value ? regionAr || regionEn : regionEn || regionAr,
    regionAr,
    regionEn,
    shortDescription: isArabic.value
      ? shortDescriptionAr || shortDescriptionEn
      : shortDescriptionEn || shortDescriptionAr,
    shortDescriptionAr,
    shortDescriptionEn,
    description: isArabic.value ? descriptionAr || descriptionEn : descriptionEn || descriptionAr,
    descriptionAr,
    descriptionEn,
    image: item.image || localItem?.image || '',
    featured: extraData.featured ?? localItem?.featured ?? false,
    status: item.status || '',
  }
}

async function fetchClothing() {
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
      throw new Error(result.message || 'Unable to load clothing.')
    }

    clothing.value = result.data
      .filter((item) => item.status === 'published')
      .map(normalizeClothing)
  } catch (error) {
    console.error('Clothing API Error:', error)

    errorMessage.value = isArabic.value
      ? 'تعذر تحميل الملابس التراثية. تأكد من تشغيل خادم Laravel وحاول مرة أخرى.'
      : 'Unable to load traditional clothing. Make sure the Laravel server is running and try again.'
  } finally {
    loading.value = false
  }
}

const filteredClothing = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  if (!query) return clothing.value

  return clothing.value.filter((item) => {
    const searchText = [
      item.nameAr,
      item.nameEn,
      item.regionAr,
      item.regionEn,
      item.categoryAr,
      item.categoryEn,
      item.descriptionAr,
      item.descriptionEn,
      item.shortDescriptionAr,
      item.shortDescriptionEn,
    ]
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

// تحديث النصوص المعروضة عند تغيير اللغة
function updateClothingLanguage() {
  clothing.value = clothing.value.map((item) => ({
    ...item,
    name: isArabic.value ? item.nameAr || item.nameEn : item.nameEn || item.nameAr,
    category: isArabic.value
      ? item.categoryAr || item.categoryEn
      : item.categoryEn || item.categoryAr,
    region: isArabic.value ? item.regionAr || item.regionEn : item.regionEn || item.regionAr,
    shortDescription: isArabic.value
      ? item.shortDescriptionAr || item.shortDescriptionEn
      : item.shortDescriptionEn || item.shortDescriptionAr,
    description: isArabic.value
      ? item.descriptionAr || item.descriptionEn
      : item.descriptionEn || item.descriptionAr,
  }))
}

// إعادة ضبط بيانات العرض عند تغيير اللغة
watch(locale, () => {
  updateClothingLanguage()
})

onMounted(fetchClothing)
</script>

<template>
  <div class="min-h-screen bg-[#F8F7F2]" :dir="direction">
    <MainNavbar />

    <main>
      <!-- Hero Section -->
      <section class="relative overflow-hidden bg-[#3D302D]">
        <img
          v-if="clothing[0]?.image"
          :src="clothing[0].image"
          :alt="isArabic ? 'الثوب الفلسطيني المطرز' : 'Traditional Palestinian embroidered dress'"
          class="absolute inset-0 h-full w-full object-cover opacity-30"
        />

        <div
          class="absolute inset-0 bg-gradient-to-l from-[#302321]/95 via-[#3D302D]/85 to-[#3D302D]/50"
        ></div>

        <div class="relative mx-auto max-w-7xl px-6 py-20 text-center sm:py-24">
          <span
            class="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-bold text-[#E6CD91] backdrop-blur-sm"
          >
            <span class="h-2 w-2 rounded-full bg-[#D6B56D]"></span>

            {{ t('clothing.heroBadge') }}
          </span>

          <h1 class="mb-6 text-4xl font-black leading-relaxed text-white sm:text-5xl lg:text-6xl">
            {{ t('clothing.title') }}
          </h1>

          <p class="mx-auto max-w-2xl text-base leading-9 text-gray-200 sm:text-lg">
            {{ t('clothing.heroDescription') }}
          </p>

          <!-- Information Cards -->
          <div class="mx-auto mt-10 grid max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
            <div
              class="flex items-center gap-4 rounded-2xl border border-white/20 bg-white/10 px-5 py-5 text-start shadow-lg backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-white/15"
            >
              <div
                class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6CD91]/15 text-[#E6CD91]"
              >
                <Shirt :size="20" :stroke-width="1.8" />
              </div>

              <div>
                <h3 class="text-lg font-black text-[#E6CD91]">
                  {{ t('clothing.traditionalFashion') }}
                </h3>

                <p class="mt-1 text-sm text-gray-200">
                  {{ t('clothing.traditionalFashionDescription') }}
                </p>
              </div>
            </div>

            <div
              class="flex items-center gap-4 rounded-2xl border border-white/20 bg-white/10 px-5 py-5 text-start shadow-lg backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-white/15"
            >
              <div
                class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6CD91]/15 text-[#E6CD91]"
              >
                <Palette :size="20" :stroke-width="1.8" />
              </div>

              <div>
                <h3 class="text-lg font-black text-[#E6CD91]">
                  {{ t('clothing.embroidery') }}
                </h3>

                <p class="mt-1 text-sm text-gray-200">
                  {{ t('clothing.embroideryDescription') }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div
          class="absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-l from-[#176B45] via-[#D6B56D] to-[#A72C35]"
        ></div>
      </section>

      <!-- Clothing Content -->
      <section class="mx-auto max-w-7xl px-6 py-16 sm:py-20">
        <div class="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span class="mb-3 block text-sm font-bold text-[#A72C35]">
              {{ t('clothing.sectionBadge') }}
            </span>

            <h2 class="text-3xl font-black text-[#174B35]">
              {{ t('clothing.sectionTitle') }}
            </h2>

            <p class="mt-3 leading-8 text-gray-500">
              {{ t('clothing.sectionDescription') }}
            </p>
          </div>

          <span class="w-fit rounded-xl bg-[#F5E9E8] px-5 py-3 text-sm font-bold text-[#A72C35]">
            {{ t('clothing.resultsCount', { count: filteredClothing.length }) }}
          </span>
        </div>

        <!-- Search -->
        <div class="mb-12 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
          <div class="mb-3 flex items-center gap-2">
            <span class="text-xl text-[#176B45]">⌕</span>

            <h3 class="font-bold text-[#174B35]">
              {{ t('clothing.searchTitle') }}
            </h3>
          </div>

          <SearchBar
            :placeholder="t('clothing.searchPlaceholder')"
            @search="searchQuery = $event"
          />
        </div>

        <!-- Loading -->
        <div
          v-if="loading"
          class="rounded-3xl border border-gray-100 bg-white px-6 py-20 text-center shadow-sm"
        >
          <div
            class="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#176B45]"
          ></div>

          <p class="font-bold text-[#174B35]">
            {{ t('clothing.loading') }}
          </p>
        </div>

        <!-- API Error -->
        <div
          v-else-if="errorMessage"
          class="rounded-3xl border border-red-100 bg-white px-6 py-16 text-center shadow-sm"
        >
          <h2 class="mb-3 text-xl font-black text-[#A72C35]">
            {{ t('clothing.errorTitle') }}
          </h2>

          <p class="mb-7 text-sm leading-8 text-gray-500">
            {{ errorMessage }}
          </p>

          <button
            type="button"
            class="rounded-xl bg-[#176B45] px-7 py-3 font-bold text-white transition hover:bg-[#105437]"
            @click="fetchClothing"
          >
            {{ t('clothing.retry') }}
          </button>
        </div>

        <!-- Clothing Grid -->
        <div
          v-else-if="filteredClothing.length"
          class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3"
        >
          <ContentCard
            v-for="item in filteredClothing"
            :key="item.id"
            :title="item.name"
            :description="item.shortDescription || item.description"
            :location="item.region"
            :category="item.category"
            :image="item.image"
            :link="`/clothing/${item.slug}`"
            :is-favorite="favorites.includes(item.id)"
            @toggle-favorite="toggleFavorite(item.id)"
          />
        </div>

        <!-- Empty Search Result -->
        <div
          v-else
          class="rounded-3xl border border-gray-100 bg-white px-6 py-20 text-center shadow-sm"
        >
          <div
            class="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#F5E9E8] text-4xl text-[#A72C35]"
          >
            ⌕
          </div>

          <h2 class="mb-3 text-2xl font-black text-[#174B35]">
            {{ searchQuery ? t('clothing.noSearchResults') : t('clothing.noClothing') }}
          </h2>

          <p class="mb-7 text-sm leading-8 text-gray-500">
            {{
              searchQuery ? t('clothing.noSearchDescription') : t('clothing.noClothingDescription')
            }}
          </p>

          <button
            v-if="searchQuery"
            type="button"
            class="rounded-xl bg-[#176B45] px-7 py-3 font-bold text-white transition hover:bg-[#105437]"
            @click="searchQuery = ''"
          >
            {{ t('clothing.showAll') }}
          </button>
        </div>
      </section>

      <!-- Closing Banner -->
      <section class="mx-auto max-w-7xl px-6 pb-16">
        <div class="rounded-3xl bg-[#3D302D] px-7 py-10 text-center sm:px-12">
          <span class="mb-4 block text-3xl text-[#D6B56D]">✦</span>

          <h2 class="mb-4 text-2xl font-black text-white">
            {{ t('clothing.closingTitle') }}
          </h2>

          <p class="mx-auto max-w-2xl leading-8 text-gray-200">
            {{ t('clothing.closingDescription') }}
          </p>
        </div>
      </section>
    </main>

    <MainFooter />
  </div>
</template>
