<script setup>
import { ref, watch, computed } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  image: {
    type: String,
    default: '',
  },
  location: {
    type: String,
    default: 'فلسطين',
  },
  category: {
    type: String,
    default: '',
  },
  link: {
    type: String,
    default: '/',
  },
  isFavorite: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['toggleFavorite'])

const { locale } = useI18n()

const isArabic = computed(() => locale.value === 'ar')
const direction = computed(() => (isArabic.value ? 'rtl' : 'ltr'))

const imageFailed = ref(false)

const locationLabel = computed(() => {
  if (!isArabic.value && props.location === 'فلسطين') {
    return 'Palestine'
  }

  return props.location
})

const imageFallbackText = computed(() =>
  isArabic.value ? 'اكتشف جمال فلسطين' : 'Discover the Beauty of Palestine',
)

const favoriteLabel = computed(() => {
  if (isArabic.value) {
    return props.isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'
  }

  return props.isFavorite ? 'Remove from favorites' : 'Add to favorites'
})

const detailsLabel = computed(() => (isArabic.value ? 'اكتشف المزيد' : 'Discover More'))

const arrow = computed(() => (isArabic.value ? '←' : '→'))

watch(
  () => props.image,
  () => {
    imageFailed.value = false
  },
)
</script>

<template>
  <article
    class="group flex h-full flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-xl"
    :dir="direction"
  >
    <!-- Image Section -->
    <div class="relative h-60 shrink-0 overflow-hidden bg-[#E8EFEA]">
      <img
        v-if="image && !imageFailed"
        :src="image"
        :alt="title"
        loading="lazy"
        decoding="async"
        class="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-110"
        @error="imageFailed = true"
      />

      <!-- Image Fallback -->
      <div
        v-else
        class="flex h-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#E8EFEA] to-[#D5E4D9] text-[#176B45]"
      >
        <span class="text-6xl">✦</span>
        <span class="text-sm font-bold">{{ imageFallbackText }}</span>
      </div>

      <!-- Image Overlay -->
      <div
        class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10 opacity-70 transition-opacity duration-300 group-hover:opacity-90"
      ></div>

      <!-- Category Badge -->
      <span
        v-if="category"
        class="absolute right-4 top-4 rounded-full border border-white/30 bg-[#176B45]/95 px-4 py-2 text-xs font-bold text-white shadow-md backdrop-blur-sm"
      >
        {{ category }}
      </span>

      <!-- Favorite Button -->
      <button
        type="button"
        class="absolute left-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/60 bg-white/95 text-2xl shadow-md transition duration-300 hover:scale-110 hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#176B45] focus:ring-offset-2"
        :class="isFavorite ? 'text-red-600' : 'text-gray-500'"
        :aria-label="favoriteLabel"
        :aria-pressed="isFavorite"
        @click="emit('toggleFavorite')"
      >
        {{ isFavorite ? '♥' : '♡' }}
      </button>
    </div>

    <!-- Content Section -->
    <div class="flex flex-1 flex-col p-6">
      <!-- Location -->
      <div class="mb-4 flex items-center gap-2 text-sm text-gray-500">
        <span
          class="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8EFEA] text-[#176B45]"
        >
          📍
        </span>

        <span class="font-medium">{{ locationLabel }}</span>
      </div>

      <!-- Title -->
      <h3
        class="mb-3 text-xl font-black leading-relaxed text-[#174B35] transition-colors duration-300 group-hover:text-[#A72C35]"
      >
        {{ title }}
      </h3>

      <!-- Description -->
      <p class="mb-6 flex-1 text-sm leading-8 text-gray-600">
        {{ description }}
      </p>

      <!-- Details Link -->
      <div class="border-t border-gray-100 pt-4">
        <RouterLink
          :to="link"
          class="group/link inline-flex items-center gap-3 font-extrabold text-[#176B45] transition-colors duration-300 hover:text-[#A72C35]"
        >
          {{ detailsLabel }}

          <span
            class="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8EFEA] transition-all duration-300 group-hover/link:bg-[#176B45] group-hover/link:text-white"
            :class="
              isArabic
                ? 'group-hover/link:translate-x-[-4px]'
                : 'group-hover/link:translate-x-[4px]'
            "
          >
            {{ arrow }}
          </span>
        </RouterLink>
      </div>
    </div>
  </article>
</template>
