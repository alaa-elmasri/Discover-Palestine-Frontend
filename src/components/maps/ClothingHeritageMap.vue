<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const props = defineProps({
  items: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['close'])

const { locale } = useI18n()
const isArabic = computed(() => locale.value === 'ar')

const mapElement = ref(null)
const selectedRegion = ref('ramallah')
const mapReady = ref(false)

let map = null
let markersLayer = null

const regions = [
  {
    id: 'ramallah',
    names: ['رام الله', 'ramallah'],
    nameAr: 'رام الله',
    nameEn: 'Ramallah',
    coordinates: [31.9038, 35.2034],
  },
  {
    id: 'bethlehem',
    names: ['بيت لحم', 'bethlehem'],
    nameAr: 'بيت لحم',
    nameEn: 'Bethlehem',
    coordinates: [31.7054, 35.2024],
  },
  {
    id: 'majdali',
    names: ['المجدل', 'المجدل عسقلان', 'majdali', 'majd al'],
    nameAr: 'المجدل',
    nameEn: 'Majdal',
    coordinates: [31.6693, 34.5715],
  },
]

const text = computed(() =>
  isArabic.value
    ? {
        title: 'حكاية الثوب الفلسطيني',
        subtitle: 'اكتشف الأزياء التراثية الفلسطينية من خلال خريطة جغرافية تفاعلية.',
        close: 'إغلاق الخريطة',
        choose: 'اختر منطقة واكتشف زيّها التراثي',
        garments: 'الأزياء التراثية',
        count: 'قطعة',
        palestine: 'تراث فلسطين',
        palestineDescription: 'أزياء فلسطينية عامة تعبّر عن الهوية والتراث الفلسطيني.',
        noItems: 'لا توجد أزياء منشورة مرتبطة بهذه المنطقة حاليًا.',
        viewDetails: 'اكتشف هذا الزي',
        mapLabel: 'خريطة جغرافية تفاعلية لفلسطين',
        mapNote: 'حرّك الخريطة لاستكشاف المناطق، واستخدم أزرار التكبير والتصغير.',
        olive: 'فلسطين أرض الزيتون والتراث',
        embroidery: 'خيوط من حكايتنا',
        zoomHint: 'يمكنك تحريك الخريطة وتكبيرها',
        mapLoading: 'جاري تحميل الخريطة...',
        mapError: 'تعذر تحميل الخريطة. تحقق من اتصال الإنترنت.',
        location: 'الموقع الجغرافي',
        general: 'أزياء فلسطينية عامة',
      }
    : {
        title: 'The Story of Palestinian Dress',
        subtitle:
          'Discover Palestinian traditional clothing through an interactive geographical map.',
        close: 'Close Map',
        choose: 'Choose a region to discover its traditional dress',
        garments: 'Traditional Clothing',
        count: 'items',
        palestine: 'Palestinian Heritage',
        palestineDescription:
          'General Palestinian clothing representing Palestinian identity and heritage.',
        noItems: 'No published clothing items are currently associated with this region.',
        viewDetails: 'Discover this garment',
        mapLabel: 'Interactive geographical map of Palestine',
        mapNote: 'Drag the map to explore regions and use the zoom controls.',
        olive: 'Palestine: Land of Olive Trees and Heritage',
        embroidery: 'Threads of Our Story',
        zoomHint: 'You can drag and zoom the map',
        mapLoading: 'Loading map...',
        mapError: 'Unable to load the map. Check your internet connection.',
        location: 'Geographical Location',
        general: 'General Palestinian Clothing',
      },
)

function normalizeRegion(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
}

function getRegionId(item) {
  const region = normalizeRegion(item.region)

  if (!region || ['فلسطين', 'palestine'].includes(region)) {
    return 'palestine'
  }

  const match = regions.find((entry) =>
    entry.names.some((name) => normalizeRegion(name) === region),
  )

  return match?.id || null
}

const selectedRegionData = computed(() =>
  regions.find((region) => region.id === selectedRegion.value),
)

const selectedItems = computed(() =>
  props.items.filter((item) => getRegionId(item) === selectedRegion.value),
)

const selectedRegionName = computed(() => {
  if (selectedRegion.value === 'palestine') {
    return text.value.palestine
  }

  if (!selectedRegionData.value) return ''

  return isArabic.value ? selectedRegionData.value.nameAr : selectedRegionData.value.nameEn
})

const availableRegions = computed(() => regions.filter((region) => regionCount(region.id) > 0))

const generalItems = computed(() => props.items.filter((item) => getRegionId(item) === 'palestine'))

function regionName(region) {
  return isArabic.value ? region.nameAr : region.nameEn
}

function garmentName(item) {
  return isArabic.value
    ? item.name || item.title_ar || ''
    : item.nameEn || item.name || item.title_en || ''
}

function regionCount(regionId) {
  return props.items.filter((item) => getRegionId(item) === regionId).length
}

function selectRegion(regionId, moveMap = true) {
  selectedRegion.value = regionId

  if (!map || regionId === 'palestine') return

  const region = regions.find((entry) => entry.id === regionId)

  if (region && moveMap) {
    map.flyTo(region.coordinates, 11, {
      animate: true,
      duration: 1.2,
    })
  }
}

function markerHtml(region) {
  const active = selectedRegion.value === region.id

  return `
    <div class="clothing-marker ${active ? 'clothing-marker-active' : ''}">
      <div class="clothing-marker-icon">
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 7L24 11L32 7L39 17L33 22L30 18L34 40H14L18 18L15 22L9 17L16 7Z"
            fill="#F7F0DF" stroke="#234B36" stroke-width="2.2"
            stroke-linejoin="round"/>
          <path d="M16 7L19 16L24 20L29 16L32 7"
            stroke="#A6192E" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M19 25H29M18 30H30M17 35H31"
            stroke="#A6192E" stroke-width="2" stroke-linecap="round"/>
          <path d="M24 20V39" stroke="#234B36" stroke-width="1.5"/>
          <circle cx="24" cy="25" r="1.5" fill="#C59B27"/>
          <circle cx="24" cy="30" r="1.5" fill="#C59B27"/>
          <circle cx="24" cy="35" r="1.5" fill="#C59B27"/>
        </svg>
      </div>
      <span class="clothing-marker-dot"></span>
    </div>
  `
}

function refreshMarkers() {
  if (!map || !markersLayer) return

  markersLayer.clearLayers()

  availableRegions.value.forEach((region) => {
    const icon = L.divIcon({
      className: 'clothing-map-div-icon',
      html: markerHtml(region),
      iconSize: [54, 66],
      iconAnchor: [27, 58],
    })

    const marker = L.marker(region.coordinates, {
      icon,
      title: regionName(region),
      keyboard: true,
      riseOnHover: true,
    })

    marker.bindTooltip(regionName(region), {
      direction: 'top',
      offset: [0, -48],
      className: 'clothing-map-tooltip',
    })

    marker.on('click', () => {
      selectRegion(region.id)
    })

    marker.addTo(markersLayer)
  })
}

function initializeMap() {
  if (!mapElement.value || map) return

  map = L.map(mapElement.value, {
    center: [31.82, 34.95],
    zoom: 8,
    minZoom: 7,
    maxZoom: 17,
    zoomControl: false,
    scrollWheelZoom: true,
    attributionControl: true,
  })

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
  }).addTo(map)

  L.control
    .zoom({
      position: 'bottomright',
    })
    .addTo(map)

  markersLayer = L.layerGroup().addTo(map)

  refreshMarkers()
  mapReady.value = true

  nextTick(() => {
    map?.invalidateSize()
  })
}

function fitAllRegions() {
  if (!map || !availableRegions.value.length) return

  const coordinates = availableRegions.value.map((region) => region.coordinates)

  if (coordinates.length === 1) {
    map.flyTo(coordinates[0], 11, {
      animate: true,
      duration: 1,
    })
    return
  }

  map.fitBounds(L.latLngBounds(coordinates), {
    padding: [55, 55],
    maxZoom: 10,
    animate: true,
  })
}

watch(
  () => props.items,
  () => {
    const currentExists =
      selectedRegion.value === 'palestine' || regionCount(selectedRegion.value) > 0

    if (!currentExists) {
      const firstAvailable = availableRegions.value[0]
      selectedRegion.value = firstAvailable?.id || 'palestine'
    }

    nextTick(() => {
      refreshMarkers()
    })
  },
  { deep: true },
)

watch(selectedRegion, () => {
  nextTick(() => {
    refreshMarkers()
  })
})

onMounted(() => {
  const firstAvailable = availableRegions.value[0]

  if (firstAvailable && regionCount(selectedRegion.value) === 0) {
    selectedRegion.value = firstAvailable.id
  }

  nextTick(() => {
    initializeMap()
  })
})

onBeforeUnmount(() => {
  if (map) {
    map.remove()
    map = null
    markersLayer = null
  }

  mapReady.value = false
})
</script>

<template>
  <div
    class="fixed inset-0 z-[100] flex items-center justify-center bg-[#171b18]/80 p-2 backdrop-blur-sm sm:p-5"
    @click.self="emit('close')"
  >
    <section
      class="flex max-h-[96vh] w-full max-w-7xl flex-col overflow-hidden rounded-3xl border border-[#d8c6a5] bg-[#f7f4ea] shadow-2xl"
      :dir="isArabic ? 'rtl' : 'ltr'"
    >
      <!-- Header -->
      <header
        class="relative overflow-hidden border-b border-[#dfd2b9] bg-[#fffaf0] px-5 py-5 sm:px-8"
      >
        <div
          class="pointer-events-none absolute inset-0 opacity-[0.08]"
          style="
            background-image: repeating-linear-gradient(
              45deg,
              #a6192e 0,
              #a6192e 1px,
              transparent 1px,
              transparent 13px
            );
          "
        ></div>

        <div class="relative flex items-center justify-between gap-4">
          <div>
            <div class="mb-2 flex items-center gap-2">
              <span class="h-1 w-8 rounded-full bg-[#a6192e]"></span>
              <span class="text-xs font-black tracking-wider text-[#a6192e]">
                {{ text.embroidery }}
              </span>
            </div>

            <h2 class="text-xl font-black text-[#234b36] sm:text-3xl">
              {{ text.title }}
            </h2>

            <p class="mt-2 max-w-2xl text-sm leading-6 text-[#766a58]">
              {{ text.subtitle }}
            </p>
          </div>

          <button
            type="button"
            :aria-label="text.close"
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d9c39d] bg-white text-2xl font-bold text-[#a6192e] transition hover:rotate-90 hover:bg-[#a6192e] hover:text-white"
            @click="emit('close')"
          >
            ×
          </button>
        </div>
      </header>

      <!-- Main -->
      <div class="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[1.15fr_0.85fr]">
        <!-- Map Section -->
        <div class="border-b border-[#e4d8c3] p-4 sm:p-6 lg:border-b-0 lg:border-e">
          <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="font-black text-[#234b36]">
                {{ text.choose }}
              </h3>
              <p class="mt-1 text-xs text-[#8c806d]">
                {{ text.zoomHint }}
              </p>
            </div>

            <span
              class="rounded-full border border-[#d9c39d] bg-white px-3 py-1.5 text-xs font-bold text-[#8c4735]"
            >
              {{ isArabic ? 'فلسطين' : 'Palestine' }}
            </span>
          </div>

          <div
            class="relative overflow-hidden rounded-2xl border border-[#d9c39d] bg-[#e8e7dc] shadow-inner"
          >
            <div
              ref="mapElement"
              class="heritage-leaflet-map"
              role="application"
              :aria-label="text.mapLabel"
            ></div>

            <div
              v-if="!mapReady"
              class="absolute inset-0 z-[500] flex items-center justify-center bg-[#e8e7dc]/90 text-sm font-bold text-[#234b36]"
            >
              {{ text.mapLoading }}
            </div>

            <div
              class="pointer-events-none absolute start-3 top-3 z-[400] rounded-xl border border-white/70 bg-[#fffaf0]/95 px-3 py-2 shadow-md"
            >
              <p class="text-sm font-black text-[#234b36]">
                {{ isArabic ? 'فلسطين' : 'Palestine' }}
              </p>
              <p class="mt-1 text-[10px] font-bold text-[#a6192e]">
                {{ text.olive }}
              </p>
            </div>

            <button
              type="button"
              class="absolute bottom-3 start-3 z-[400] rounded-xl border border-[#d9c39d] bg-[#fffaf0]/95 px-3 py-2 text-xs font-black text-[#234b36] shadow-md transition hover:bg-[#234b36] hover:text-white"
              @click="fitAllRegions"
            >
              {{ isArabic ? 'عرض جميع المناطق' : 'Show all regions' }}
            </button>
          </div>

          <p class="mt-3 text-center text-xs leading-6 text-[#86745d]">
            {{ text.mapNote }}
          </p>

          <!-- Region selector -->
          <div class="mt-5">
            <h4 class="mb-3 text-sm font-black text-[#234b36]">
              {{ isArabic ? 'المناطق المتاحة' : 'Available Regions' }}
            </h4>

            <div class="flex flex-wrap gap-2">
              <button
                v-for="region in availableRegions"
                :key="region.id"
                type="button"
                class="rounded-xl border px-4 py-2.5 text-sm font-bold transition"
                :class="
                  selectedRegion === region.id
                    ? 'border-[#a6192e] bg-[#a6192e] text-white shadow-md'
                    : 'border-[#d9c39d] bg-white text-[#234b36] hover:border-[#a6192e]'
                "
                @click="selectRegion(region.id)"
              >
                {{ regionName(region) }}
                <span class="ms-1 text-xs opacity-80"> ({{ regionCount(region.id) }}) </span>
              </button>
            </div>
          </div>

          <!-- General Palestinian clothing selector -->
          <button
            v-if="generalItems.length"
            type="button"
            class="mt-4 flex w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-sm font-black transition"
            :class="
              selectedRegion === 'palestine'
                ? 'border-[#a6192e] bg-[#a6192e] text-white'
                : 'border-[#c9aa79] bg-[#fffaf0] text-[#234b36] hover:border-[#a6192e]'
            "
            @click="selectRegion('palestine', false)"
          >
            <span>{{ text.general }}</span>
            <span class="text-xs">({{ generalItems.length }})</span>
          </button>
        </div>

        <!-- Clothing Results -->
        <div class="bg-[#fffaf0] p-5 sm:p-7">
          <div class="mb-6 flex items-center justify-between gap-3">
            <div>
              <span class="text-xs font-black text-[#a6192e]">
                {{ text.garments }}
              </span>

              <h3 class="mt-2 text-2xl font-black text-[#234b36]">
                {{ selectedRegionName }}
              </h3>

              <div class="mt-2 flex gap-1">
                <span
                  v-for="n in 5"
                  :key="n"
                  class="h-1.5 w-5 rounded-full"
                  :class="n % 2 ? 'bg-[#a6192e]' : 'bg-[#234b36]'"
                ></span>
              </div>
            </div>

            <span
              class="rounded-xl border border-[#d9c39d] bg-[#f5eddd] px-4 py-2 text-sm font-black text-[#234b36]"
            >
              {{ selectedItems.length }} {{ text.count }}
            </span>
          </div>

          <p
            v-if="selectedRegion === 'palestine'"
            class="mb-5 rounded-xl border-r-4 border-[#a6192e] bg-[#f5eddd] p-4 text-sm leading-7 text-[#766a58]"
          >
            {{ text.palestineDescription }}
          </p>

          <!-- Clothing Cards -->
          <div v-if="selectedItems.length" class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <article
              v-for="item in selectedItems"
              :key="item.id || item.slug"
              class="group overflow-hidden rounded-2xl border border-[#e6d8bd] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#b58a54] hover:shadow-xl"
            >
              <div class="relative overflow-hidden bg-[#eee1c7]">
                <img
                  v-if="item.image"
                  :src="item.image"
                  :alt="garmentName(item)"
                  loading="lazy"
                  class="h-48 w-full object-cover transition duration-500 group-hover:scale-105"
                />

                <div v-else class="flex h-48 items-center justify-center text-5xl text-[#a6192e]">
                  ✿
                </div>

                <span
                  class="absolute bottom-3 right-3 rounded-lg border border-[#fff8e9] bg-[#234b36]/90 px-3 py-1 text-xs font-bold text-white"
                >
                  {{ selectedRegionName }}
                </span>
              </div>

              <div class="p-4">
                <h4 class="font-black leading-7 text-[#234b36]">
                  {{ garmentName(item) }}
                </h4>

                <RouterLink
                  :to="`/clothing/${item.slug}`"
                  class="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#234b36] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#a6192e]"
                >
                  {{ text.viewDetails }}
                  <span>{{ isArabic ? '←' : '→' }}</span>
                </RouterLink>
              </div>
            </article>
          </div>

          <!-- Empty State -->
          <div
            v-else
            class="flex min-h-64 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#d9c39d] bg-[#f5eddd] px-5 py-10 text-center"
          >
            <div class="mb-4 text-5xl text-[#a6192e]">✿</div>
            <p class="max-w-xs text-sm leading-7 text-[#766a58]">
              {{ text.noItems }}
            </p>
          </div>

          <div class="mt-7 border-t border-[#e6d8bd] pt-5 text-center">
            <p class="text-xs font-bold leading-6 text-[#9a8060]">
              {{
                isArabic
                  ? 'من تراث أجدادنا... إلى ذاكرة أجيالنا'
                  : 'From Our Ancestors’ Heritage to Future Generations'
              }}
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style>
.heritage-leaflet-map {
  width: 100%;
  height: 510px;
  z-index: 1;
  background: #e8e7dc;
}

.clothing-map-div-icon {
  background: transparent;
  border: none;
}

.clothing-marker {
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: transform 180ms ease;
}

.clothing-marker-icon {
  display: flex;
  width: 48px;
  height: 48px;
  align-items: center;
  justify-content: center;
  border: 3px solid #fffaf0;
  border-radius: 50%;
  background: #234b36;
  box-shadow: 0 3px 12px #0004;
  transition: all 180ms ease;
}

.clothing-marker-icon svg {
  width: 34px;
  height: 34px;
}

.clothing-marker-dot {
  width: 8px;
  height: 8px;
  margin-top: 3px;
  border: 2px solid #fffaf0;
  border-radius: 50%;
  background: #a6192e;
  box-shadow: 0 1px 5px #0005;
}

.clothing-marker-active .clothing-marker-icon {
  transform: scale(1.14);
  border-color: #a6192e;
  background: #a6192e;
  box-shadow:
    0 0 0 5px #a6192e35,
    0 4px 14px #0005;
}

.clothing-map-tooltip {
  border: 1px solid #d9c39d !important;
  border-radius: 9px !important;
  background: #fffaf0 !important;
  color: #234b36 !important;
  font-family: inherit;
  font-size: 12px;
  font-weight: 900;
  box-shadow: 0 3px 10px #0002 !important;
}

.clothing-map-tooltip::before {
  border-top-color: #fffaf0 !important;
}

.heritage-leaflet-map .leaflet-control-zoom a {
  color: #234b36;
  font-weight: bold;
}

.heritage-leaflet-map .leaflet-control-attribution {
  font-size: 9px;
}

@media (max-width: 640px) {
  .heritage-leaflet-map {
    height: 400px;
  }
}
</style>
