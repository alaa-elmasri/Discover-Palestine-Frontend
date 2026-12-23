<script setup>
import { ref, watch, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Search, X } from 'lucide-vue-next'

const props = defineProps({
  placeholder: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['search'])

const { locale } = useI18n()

const isArabic = computed(() => locale.value === 'ar')
const direction = computed(() => (isArabic.value ? 'rtl' : 'ltr'))

const translatedPlaceholder = computed(() => {
  if (props.placeholder) {
    return props.placeholder
  }

  return isArabic.value
    ? 'ابحث عن مدينة أو معلم أو تراث فلسطيني...'
    : 'Search for a city, landmark, or Palestinian heritage...'
})

const searchLabel = computed(() => (isArabic.value ? 'البحث في الموقع' : 'Search the website'))

const clearLabel = computed(() => (isArabic.value ? 'مسح البحث' : 'Clear search'))

const clearText = computed(() => (isArabic.value ? 'مسح' : 'Clear'))

const helperText = computed(() =>
  isArabic.value
    ? 'اكتب كلمة للبحث في المحتوى المتاح'
    : 'Enter a keyword to search available content',
)

const searchQuery = ref('')

watch(searchQuery, (value) => {
  emit('search', value.trim())
})

function clearSearch() {
  searchQuery.value = ''
}
</script>

<template>
  <div class="relative mx-auto w-full max-w-2xl" :dir="direction">
    <div
      class="group flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-sm transition-all duration-300 hover:border-[#176B45]/40 hover:shadow-md focus-within:border-[#176B45] focus-within:ring-4 focus-within:ring-[#176B45]/10"
    >
      <Search
        :size="21"
        :stroke-width="2"
        class="shrink-0 text-[#176B45] transition-transform duration-300 group-focus-within:scale-110"
      />

      <input
        v-model="searchQuery"
        type="search"
        :placeholder="translatedPlaceholder"
        class="w-full min-w-0 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
        :aria-label="searchLabel"
        :dir="direction"
      />

      <button
        v-if="searchQuery"
        type="button"
        class="flex shrink-0 items-center gap-1.5 rounded-lg bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-500 transition hover:bg-red-50 hover:text-red-600"
        :aria-label="clearLabel"
        @click="clearSearch"
      >
        <X :size="15" />
        <span>{{ clearText }}</span>
      </button>
    </div>

    <p class="mt-2 px-2 text-xs text-gray-400">
      {{ helperText }}
    </p>
  </div>
</template>
