<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { Hammer, Palette } from 'lucide-vue-next'

import MainNavbar from '../components/layout/MainNavbar.vue'
import MainFooter from '../components/layout/MainFooter.vue'
import ContentCard from '../components/common/ContentCard.vue'
import SearchBar from '../components/common/SearchBar.vue'

import { handicrafts, fetchHandicrafts } from '../data/handicrafts.js'

const { locale } = useI18n()

const searchQuery = ref('')
const favorites = ref([])
const isLoading = ref(true)
const loadError = ref(false)

const isArabic = computed(() => locale.value === 'ar')
const direction = computed(() => (isArabic.value ? 'rtl' : 'ltr'))

const translations = {
  ar: {
    badge: 'إبداع الأيدي الفلسطينية',
    title: 'الحرف اليدوية الفلسطينية',
    subtitle:
      'اكتشف مهارات الحرفيين الفلسطينيين وإبداعاتهم، وتعرّف على الصناعات التقليدية التي تحافظ على أصالة التراث وتنقل خبرات الأجداد.',
    traditionalCrafts: 'الحرف التقليدية',
    traditionalCraftsDescription: 'صناعات يدوية من التراث الفلسطيني',
    creativity: 'مهارة وإبداع',
    creativityDescription: 'فن يحفظ حكايات الأجداد',
    sectionLabel: 'من مهارة الأجداد إلى إبداع الحاضر',
    sectionTitle: 'استكشف الحرف الفلسطينية',
    sectionDescription: 'صناعات يدوية تجمع بين المهارة والجمال والهوية الثقافية.',
    results: 'نتيجة',
    searchTitle: 'ابحث عن حرفة يدوية',
    searchPlaceholder: 'اكتب اسم الحرفة أو المنطقة أو نوع الصناعة...',
    loading: 'جارٍ تحميل الحرف اليدوية...',
    loadError: 'تعذر تحميل الحرف اليدوية',
    emptyTitle: 'لم يتم العثور على نتائج',
    errorDescription: 'تعذر الاتصال بالخادم. تأكد من تشغيل Laravel ثم أعد المحاولة.',
    emptyDescription: 'لم نعثر على حرفة تطابق بحثك. جرّب كتابة اسم حرفة أو منطقة أخرى.',
    retry: 'إعادة المحاولة',
    showAll: 'عرض جميع الحرف',
    closingTitle: 'أيدٍ تبدع، وتراث لا يندثر',
    closingDescription:
      'الحرف اليدوية الفلسطينية جزء من ذاكرتنا الثقافية، تحمل مهارات الأجداد وتُبقي الفنون والصناعات التقليدية حاضرة عبر الأجيال.',
    category: 'حرفة يدوية',
    region: 'فلسطين',
  },

  en: {
    badge: 'The Creativity of Palestinian Hands',
    title: 'Palestinian Handicrafts',
    subtitle:
      'Discover the skills and creativity of Palestinian artisans, and explore traditional crafts that preserve cultural heritage and pass ancestral knowledge from one generation to another.',
    traditionalCrafts: 'Traditional Crafts',
    traditionalCraftsDescription: 'Handcrafted products rooted in Palestinian heritage',
    creativity: 'Skill & Creativity',
    creativityDescription: 'Art that preserves the stories of our ancestors',
    sectionLabel: 'From Ancestral Skills to Contemporary Creativity',
    sectionTitle: 'Explore Palestinian Handicrafts',
    sectionDescription:
      'Traditional crafts that bring together skill, beauty, and cultural identity.',
    results: 'results',
    searchTitle: 'Search for a Handicraft',
    searchPlaceholder: 'Search by craft, region, or industry...',
    loading: 'Loading handicrafts...',
    loadError: 'Unable to Load Handicrafts',
    emptyTitle: 'No Results Found',
    errorDescription:
      'Unable to connect to the server. Make sure Laravel is running, then try again.',
    emptyDescription: 'No handicrafts match your search. Try another craft name or region.',
    retry: 'Try Again',
    showAll: 'Show All Handicrafts',
    closingTitle: 'Creative Hands, Living Heritage',
    closingDescription:
      'Palestinian handicrafts are part of our cultural memory. They preserve ancestral skills and keep traditional arts and industries alive across generations.',
    category: 'Handicraft',
    region: 'Palestine',
  },
}

// ترجمات التصنيفات والمناطق.
const categoryTranslations = {
  'تطريز يدوي': 'Traditional Embroidery',
  'صناعة تقليدية': 'Traditional Industry',
  'صناعة يدوية': 'Handicraft',
  'حرفة تقليدية': 'Traditional Craft',
  'فن تشكيلي': 'Decorative Arts',
  'صناعة يدوية تراثية': 'Traditional Handicraft',
  'أشغال خشبية': 'Woodcraft',
  'حرفة يدوية': 'Handicraft',
}

const regionTranslations = {
  فلسطين: 'Palestine',
  نابلس: 'Nablus',
  الخليل: 'Hebron',
  'بيت لحم': 'Bethlehem',
}

// تجهيز بيانات الحرفة حسب اللغة المختارة.
function getDisplayHandicraft(item) {
  if (isArabic.value) {
    return {
      ...item,
      name: item.name || '',
      shortDescription: item.shortDescription || '',
      category: item.category || 'حرفة يدوية',
      region: item.region || 'فلسطين',
    }
  }

  return {
    ...item,

    name: item.nameEn || item.name || '',

    shortDescription: item.shortDescriptionEn || '',

    category: categoryTranslations[item.category] || item.category || 'Handicraft',

    region: regionTranslations[item.region] || item.region || 'Palestine',
  }
}

// العناصر المعروضة.
const displayedHandicrafts = computed(() =>
  handicrafts.map((item) => ({
    ...getDisplayHandicraft(item),
    originalId: item.id,
  })),
)

// البحث باللغتين.
const filteredHandicrafts = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  if (!query) return displayedHandicrafts.value

  return displayedHandicrafts.value.filter((item) => {
    const originalItem = handicrafts.find((craft) => craft.id === item.originalId)

    const searchText = [
      item.name,
      item.shortDescription,
      item.category,
      item.region,
      originalItem?.name,
      originalItem?.nameEn,
      originalItem?.shortDescription,
      originalItem?.shortDescriptionEn,
      originalItem?.description,
      originalItem?.descriptionEn,
      originalItem?.category,
      originalItem?.region,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return searchText.includes(query)
  })
})

// المفضلة.
function toggleFavorite(id) {
  if (favorites.value.includes(id)) {
    favorites.value = favorites.value.filter((item) => item !== id)
  } else {
    favorites.value.push(id)
  }
}

// إعادة تحميل البيانات.
async function retryLoading() {
  isLoading.value = true
  loadError.value = false

  const success = await fetchHandicrafts()

  loadError.value = !success
  isLoading.value = false
}

onMounted(async () => {
  const success = await fetchHandicrafts()

  loadError.value = !success
  isLoading.value = false
})
</script>

<template>
  <div class="min-h-screen bg-[#F8F7F2]" :dir="direction">
    <MainNavbar />

    <main>
      <!-- Hero Section -->
      <section class="relative overflow-hidden bg-[#303B32]">
        <img
          v-if="handicrafts[0]?.image"
          :src="handicrafts[0].image"
          :alt="translations[locale].title"
          class="absolute inset-0 h-full w-full object-cover opacity-30"
        />

        <div
          class="absolute inset-0 bg-gradient-to-l from-[#202D25]/95 via-[#303B32]/85 to-[#303B32]/50"
        ></div>

        <div class="relative mx-auto max-w-7xl px-6 py-20 text-center sm:py-24">
          <span
            class="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-bold text-[#E6CD91] backdrop-blur-sm"
          >
            <span class="h-2 w-2 rounded-full bg-[#D6B56D]"></span>
            {{ translations[locale].badge }}
          </span>

          <h1 class="mb-6 text-4xl font-black leading-relaxed text-white sm:text-5xl lg:text-6xl">
            {{ translations[locale].title }}
          </h1>

          <p class="mx-auto max-w-2xl text-base leading-9 text-gray-200 sm:text-lg">
            {{ translations[locale].subtitle }}
          </p>

          <!-- Information Cards -->
          <div class="mx-auto mt-10 grid max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
            <div
              class="flex items-center gap-4 rounded-2xl border border-white/20 bg-white/10 px-5 py-5 text-start shadow-lg backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-white/15"
            >
              <div
                class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6CD91]/15 text-[#E6CD91]"
              >
                <Hammer :size="20" :stroke-width="1.8" />
              </div>

              <div>
                <h3 class="text-lg font-black text-[#E6CD91]">
                  {{ translations[locale].traditionalCrafts }}
                </h3>

                <p class="mt-1 text-sm text-gray-200">
                  {{ translations[locale].traditionalCraftsDescription }}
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
                  {{ translations[locale].creativity }}
                </h3>

                <p class="mt-1 text-sm text-gray-200">
                  {{ translations[locale].creativityDescription }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div
          class="absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-l from-[#176B45] via-[#D6B56D] to-[#A72C35]"
        ></div>
      </section>

      <!-- Handicrafts Content -->
      <section class="mx-auto max-w-7xl px-6 py-16 sm:py-20">
        <div class="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span class="mb-3 block text-sm font-bold text-[#A77B35]">
              {{ translations[locale].sectionLabel }}
            </span>

            <h2 class="text-3xl font-black text-[#174B35]">
              {{ translations[locale].sectionTitle }}
            </h2>

            <p class="mt-3 leading-8 text-gray-500">
              {{ translations[locale].sectionDescription }}
            </p>
          </div>

          <span class="w-fit rounded-xl bg-[#F3EBD9] px-5 py-3 text-sm font-bold text-[#8B682D]">
            {{ filteredHandicrafts.length }}
            {{ translations[locale].results }}
          </span>
        </div>

        <!-- Search -->
        <div class="mb-12 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
          <div class="mb-3 flex items-center gap-2">
            <span class="text-xl text-[#176B45]">⌕</span>

            <h3 class="font-bold text-[#174B35]">
              {{ translations[locale].searchTitle }}
            </h3>
          </div>

          <SearchBar
            :placeholder="translations[locale].searchPlaceholder"
            @search="searchQuery = $event"
          />
        </div>

        <!-- Loading -->
        <div
          v-if="isLoading"
          class="rounded-3xl border border-gray-100 bg-white px-6 py-20 text-center shadow-sm"
        >
          <div
            class="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-[#E8EFEA] border-t-[#176B45]"
          ></div>

          <p class="font-bold text-[#174B35]">
            {{ translations[locale].loading }}
          </p>
        </div>

        <!-- Handicrafts Grid -->
        <div
          v-else-if="!loadError && filteredHandicrafts.length"
          class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3"
        >
          <ContentCard
            v-for="item in filteredHandicrafts"
            :key="item.id"
            :title="item.name"
            :description="item.shortDescription"
            :location="item.region"
            :category="item.category"
            :image="item.image"
            :link="`/handicrafts/${item.slug}`"
            :is-favorite="favorites.includes(item.originalId)"
            @toggle-favorite="toggleFavorite(item.originalId)"
          />
        </div>

        <!-- Error / Empty Search Result -->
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
            {{ loadError ? translations[locale].loadError : translations[locale].emptyTitle }}
          </h2>

          <p class="mb-7 text-sm leading-8 text-gray-500">
            {{
              loadError
                ? translations[locale].errorDescription
                : translations[locale].emptyDescription
            }}
          </p>

          <button
            v-if="loadError"
            type="button"
            class="rounded-xl bg-[#176B45] px-7 py-3 font-bold text-white transition hover:bg-[#105437]"
            @click="retryLoading"
          >
            {{ translations[locale].retry }}
          </button>

          <button
            v-else
            type="button"
            class="rounded-xl bg-[#176B45] px-7 py-3 font-bold text-white transition hover:bg-[#105437]"
            @click="searchQuery = ''"
          >
            {{ translations[locale].showAll }}
          </button>
        </div>
      </section>

      <!-- Closing Banner -->
      <section class="mx-auto max-w-7xl px-6 pb-16">
        <div class="rounded-3xl bg-[#303B32] px-7 py-10 text-center sm:px-12">
          <span class="mb-4 block text-3xl text-[#D6B56D]">✦</span>

          <h2 class="mb-4 text-2xl font-black text-white">
            {{ translations[locale].closingTitle }}
          </h2>

          <p class="mx-auto max-w-2xl leading-8 text-gray-200">
            {{ translations[locale].closingDescription }}
          </p>
        </div>
      </section>
    </main>

    <MainFooter />
  </div>
</template>
