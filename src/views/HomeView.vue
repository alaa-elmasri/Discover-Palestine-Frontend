<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'

import MainNavbar from '../components/layout/MainNavbar.vue'
import MainFooter from '../components/layout/MainFooter.vue'
import ContentCard from '../components/common/ContentCard.vue'
import { cities as cityData } from '../data/cities.js'

const { locale } = useI18n()

const isArabic = computed(() => locale.value === 'ar')
const direction = computed(() => (isArabic.value ? 'rtl' : 'ltr'))

const favorites = ref([])

// نصوص الصفحة الرئيسية باللغتين
const content = computed(() => {
  if (isArabic.value) {
    return {
      heroAlt: 'المدينة القديمة في القدس',
      heroTagline: 'حكاية أرض... وهوية شعب',
      heroTitle: 'اكتشف فلسطين',
      heroSubtitle: 'أرض التاريخ والحضارة',
      heroDescription:
        'رحلة ثقافية تأخذك بين المدن الفلسطينية العريقة، ومعالمها التاريخية، وأكلاتها الشعبية، وأزيائها وحرفها التراثية. اكتشف تفاصيل الحكاية الفلسطينية وتعرّف على جمالها وتنوعها.',
      startExploring: 'ابدأ رحلة الاكتشاف',
      exploreLandmarks: 'استكشف المعالم التاريخية',
      introductionLabel: 'اكتشف التراث الفلسطيني',
      introductionTitle: 'فلسطين ليست مجرد مكان، بل حكاية وهوية',
      introductionDescription:
        'من أزقة القدس القديمة إلى أسواق نابلس، ومن التطريز الفلسطيني إلى نكهات المطبخ الشعبي، نأخذك في جولة للتعرّف على الموروث الثقافي الفلسطيني والمحافظة على تفاصيله للأجيال القادمة.',
      categories: [
        {
          title: 'المدن الفلسطينية',
          description: 'تعرّف على المدن وتاريخها وجمالها',
        },
        {
          title: 'المعالم التاريخية',
          description: 'اكتشف المواقع والآثار التاريخية',
        },
        {
          title: 'الأكلات الشعبية',
          description: 'تذوّق حكايات المطبخ الفلسطيني',
        },
        {
          title: 'الملابس التراثية',
          description: 'تعرّف على الأثواب والتطريز الفلسطيني',
        },
      ],
      handicraftsTitle: 'الحرف اليدوية الفلسطينية',
      handicraftsDescription: 'حرف أصيلة تحكي إبداع الإنسان الفلسطيني',
      discoverHandicrafts: 'اكتشف الحرف',
      citiesLabel: 'جولة بين المدن',
      citiesTitle: 'مدن فلسطينية تستحق الاكتشاف',
      citiesDescription: 'لكل مدينة حكاية، ولكل شارع ذاكرة، ولكل مكان تاريخ.',
      discoverMore: 'اكتشف المزيد',
      cityCategory: 'مدينة فلسطينية',
      closingTitle: 'احفظ الحكاية... واكتشف فلسطين',
      closingDescription:
        'تعرّف على تراث فلسطين الغني، واكتشف تفاصيل ثقافتها ومدنها ومعالمها التي تحمل ذاكرة الأجيال.',
      closingButton: 'اكتشف التراث الفلسطيني',
    }
  }

  return {
    heroAlt: 'The Old City of Jerusalem',
    heroTagline: 'A Land’s Story... A People’s Identity',
    heroTitle: 'Discover Palestine',
    heroSubtitle: 'A Land of History and Civilization',
    heroDescription:
      'A cultural journey through Palestine’s historic cities, landmarks, traditional cuisine, clothing, and crafts. Discover the Palestinian story and explore the beauty and diversity of its heritage.',
    startExploring: 'Start Exploring',
    exploreLandmarks: 'Explore Historical Landmarks',
    introductionLabel: 'Discover Palestinian Heritage',
    introductionTitle: 'Palestine Is More Than a Place; It Is a Story and an Identity',
    introductionDescription:
      'From the old alleys of Jerusalem to the markets of Nablus, and from Palestinian embroidery to the flavors of traditional cuisine, join us on a journey through Palestinian cultural heritage and its preservation for future generations.',
    categories: [
      {
        title: 'Palestinian Cities',
        description: 'Discover the cities, their history, and their beauty',
      },
      {
        title: 'Historical Landmarks',
        description: 'Explore historic sites and archaeological landmarks',
      },
      {
        title: 'Traditional Food',
        description: 'Discover the stories behind Palestinian cuisine',
      },
      {
        title: 'Traditional Clothing',
        description: 'Explore Palestinian dresses and embroidery',
      },
    ],
    handicraftsTitle: 'Palestinian Handicrafts',
    handicraftsDescription: 'Authentic crafts reflecting Palestinian creativity',
    discoverHandicrafts: 'Explore Handicrafts',
    citiesLabel: 'A Journey Through the Cities',
    citiesTitle: 'Palestinian Cities Worth Discovering',
    citiesDescription: 'Every city has a story, every street a memory, and every place a history.',
    discoverMore: 'Discover More',
    cityCategory: 'Palestinian City',
    closingTitle: 'Preserve the Story... Discover Palestine',
    closingDescription:
      'Explore Palestine’s rich heritage, discover its culture, cities, and landmarks, and experience the memories carried through generations.',
    closingButton: 'Discover Palestinian Heritage',
  }
})

// اختصار النبذة إلى 18 كلمة في بطاقات المدن
function getShortDescription(description) {
  if (!description) return ''

  const words = description.trim().split(/\s+/)

  return words.length > 18 ? `${words.slice(0, 18).join(' ')}...` : description
}

// عرض 3 مدن فقط في الصفحة الرئيسية
const cities = computed(() =>
  cityData.slice(0, 3).map((city) => ({
    id: city.id,
    title: isArabic.value ? city.name : city.name_en || city.name,
    location: isArabic.value ? city.region : city.region_en || city.region,
    category: content.value.cityCategory,
    description: getShortDescription(
      isArabic.value ? city.description : city.description_en || city.description,
    ),
    image: city.image,
    link: `/cities/${city.slug}`,
  })),
)

function toggleFavorite(id) {
  if (favorites.value.includes(id)) {
    favorites.value = favorites.value.filter((item) => item !== id)
  } else {
    favorites.value.push(id)
  }
}
</script>

<template>
  <div class="min-h-screen overflow-hidden bg-[#F8F7F2]" :dir="direction">
    <MainNavbar />

    <main>
      <!-- Hero Section -->
      <section class="relative flex min-h-[580px] items-center overflow-hidden bg-[#123D2B]">
        <img
          v-if="cityData[0]?.image"
          :src="cityData[0].image"
          :alt="content.heroAlt"
          class="absolute inset-0 h-full w-full object-cover opacity-40"
        />

        <div
          class="absolute inset-0 bg-gradient-to-l from-[#102F23]/95 via-[#102F23]/75 to-[#102F23]/20"
        ></div>

        <div class="relative mx-auto w-full max-w-7xl px-6 py-24">
          <div class="max-w-3xl">
            <span
              class="mb-7 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2 text-sm font-semibold text-white backdrop-blur-sm"
            >
              <span class="h-2 w-2 rounded-full bg-[#D6B56D]"></span>
              {{ content.heroTagline }}
            </span>

            <h1 class="mb-7 text-4xl font-black leading-[1.5] text-white sm:text-5xl lg:text-7xl">
              {{ content.heroTitle }}
              <span class="block text-[#DCC18B]">{{ content.heroSubtitle }}</span>
            </h1>

            <p class="mb-10 max-w-2xl text-base leading-9 text-gray-200 sm:text-lg">
              {{ content.heroDescription }}
            </p>

            <div class="flex flex-wrap items-center gap-4">
              <RouterLink
                to="/cities"
                class="rounded-xl bg-[#176B45] px-8 py-4 font-bold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-[#218657]"
              >
                {{ content.startExploring }}
                <span class="mx-2">{{ isArabic ? '←' : '→' }}</span>
              </RouterLink>

              <RouterLink
                to="/landmarks"
                class="rounded-xl border border-white/60 px-8 py-4 font-bold text-white transition duration-300 hover:bg-white hover:text-[#176B45]"
              >
                {{ content.exploreLandmarks }}
              </RouterLink>
            </div>
          </div>
        </div>

        <div
          class="absolute bottom-0 left-0 h-2 w-full bg-gradient-to-l from-[#176B45] via-[#D6B56D] to-[#A72C35]"
        ></div>
      </section>

      <!-- Introduction -->
      <section class="mx-auto max-w-7xl px-6 py-20">
        <div class="mx-auto max-w-3xl text-center">
          <span class="mb-4 inline-block text-sm font-bold tracking-widest text-[#A72C35]">
            {{ content.introductionLabel }}
          </span>

          <h2 class="mb-6 text-3xl font-black leading-relaxed text-[#174B35] sm:text-4xl">
            {{ content.introductionTitle }}
          </h2>

          <p class="text-base leading-9 text-gray-600">
            {{ content.introductionDescription }}
          </p>
        </div>

        <!-- Categories -->
        <div class="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <RouterLink
            v-for="(category, index) in content.categories"
            :key="index"
            :to="['/cities', '/landmarks', '/foods', '/clothing'][index]"
            class="group rounded-2xl border border-gray-100 bg-white p-7 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
          >
            <div
              class="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl text-3xl transition group-hover:bg-[#176B45] group-hover:text-white"
              :class="['bg-[#E8F1EA]', 'bg-[#F5EEE0]', 'bg-[#F9EDE9]', 'bg-[#F0EAF4]'][index]"
            >
              {{ ['🏘️', '🕌', '🫒', '🧵'][index] }}
            </div>

            <h3 class="mb-2 text-lg font-extrabold text-[#174B35]">
              {{ category.title }}
            </h3>

            <p class="text-sm leading-7 text-gray-500">
              {{ category.description }}
            </p>
          </RouterLink>
        </div>

        <div class="mt-5">
          <RouterLink
            to="/handicrafts"
            class="group flex flex-col items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:shadow-lg sm:flex-row sm:px-10"
          >
            <div class="flex items-center gap-5">
              <div
                class="flex h-14 w-14 items-center justify-center rounded-xl bg-[#E8F1EA] text-3xl"
              >
                🏺
              </div>

              <div>
                <h3 class="mb-1 text-lg font-extrabold text-[#174B35]">
                  {{ content.handicraftsTitle }}
                </h3>

                <p class="text-sm text-gray-500">
                  {{ content.handicraftsDescription }}
                </p>
              </div>
            </div>

            <span class="font-bold text-[#176B45] transition group-hover:-translate-x-2">
              {{ content.discoverHandicrafts }}
              {{ isArabic ? '←' : '→' }}
            </span>
          </RouterLink>
        </div>
      </section>

      <!-- Featured Cities -->
      <section class="bg-[#F0EFE8] py-20">
        <div class="mx-auto max-w-7xl px-6">
          <div class="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <span class="mb-3 block text-sm font-bold text-[#A72C35]">
                {{ content.citiesLabel }}
              </span>

              <h2 class="text-3xl font-black text-[#174B35] sm:text-4xl">
                {{ content.citiesTitle }}
              </h2>

              <p class="mt-4 leading-8 text-gray-600">
                {{ content.citiesDescription }}
              </p>
            </div>

            <RouterLink
              to="/cities"
              class="w-fit rounded-xl border border-[#176B45] px-6 py-3 font-bold text-[#176B45] transition hover:bg-[#176B45] hover:text-white"
            >
              {{ content.discoverMore }}
              <span class="mx-2">{{ isArabic ? '←' : '→' }}</span>
            </RouterLink>
          </div>

          <div class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <ContentCard
              v-for="city in cities"
              :key="city.id"
              :title="city.title"
              :description="city.description"
              :location="city.location"
              :category="city.category"
              :image="city.image"
              :link="city.link"
              :is-favorite="favorites.includes(city.id)"
              @toggle-favorite="toggleFavorite(city.id)"
            />
          </div>
        </div>
      </section>

      <!-- Closing Banner -->
      <section class="mx-auto max-w-7xl px-6 py-20">
        <div
          class="relative overflow-hidden rounded-3xl bg-[#174B35] px-7 py-14 text-center sm:px-14 sm:py-16"
        >
          <div
            class="absolute -right-20 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5"
          ></div>

          <div
            class="absolute -bottom-28 -left-16 h-72 w-72 rounded-full border-[35px] border-white/5"
          ></div>

          <div class="relative">
            <span class="mb-4 block text-3xl">✦</span>

            <h2 class="mb-5 text-3xl font-black text-white sm:text-4xl">
              {{ content.closingTitle }}
            </h2>

            <p class="mx-auto mb-8 max-w-2xl leading-8 text-gray-200">
              {{ content.closingDescription }}
            </p>

            <RouterLink
              to="/handicrafts"
              class="inline-flex rounded-xl bg-[#D6B56D] px-8 py-4 font-extrabold text-[#263B2D] transition hover:-translate-y-1 hover:bg-[#E5CC91]"
            >
              {{ content.closingButton }}
              <span class="mx-2">{{ isArabic ? '←' : '→' }}</span>
            </RouterLink>
          </div>
        </div>
      </section>
    </main>

    <MainFooter />
  </div>
</template>
