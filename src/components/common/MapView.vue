<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const props = defineProps({
  places: {
    type: Array,
    default: () => [],
  },
  center: {
    type: Array,
    default: () => [31.9, 35.2],
  },
  zoom: {
    type: Number,
    default: 8,
  },
  height: {
    type: String,
    default: '450px',
  },
})

const mapElement = ref(null)

let map = null
let markersLayer = null

const markerIcon = L.divIcon({
  className: 'palestine-map-marker',
  html: `
    <div style="
      width: 30px;
      height: 30px;
      background: #176B45;
      border: 3px solid #ffffff;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow: 0 3px 10px rgba(0,0,0,.25);
    ">
      <div style="
        width: 8px;
        height: 8px;
        background: #E5CC91;
        border-radius: 50%;
        margin: 8px;
      "></div>
    </div>
  `,
  iconSize: [30, 30],
  iconAnchor: [15, 30],
})

function isValidCoordinates(place) {
  const lat = Number(place.latitude)
  const lng = Number(place.longitude)

  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  )
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    }

    return entities[character]
  })
}

function renderMarkers() {
  if (!map || !markersLayer) return

  markersLayer.clearLayers()

  const validPlaces = props.places.filter(isValidCoordinates)

  validPlaces.forEach((place) => {
    const marker = L.marker([Number(place.latitude), Number(place.longitude)], { icon: markerIcon })

    const image = place.image
      ? `<img src="${escapeHtml(place.image)}" alt="${escapeHtml(place.name || 'صورة المكان')}">`
      : ''

    marker.bindPopup(`
      <div class="map-popup">
        ${image}
        <strong>${escapeHtml(place.name || 'مكان فلسطيني')}</strong>
        <div>${escapeHtml(place.city || 'فلسطين')}</div>
      </div>
    `)

    marker.addTo(markersLayer)
  })
}

function createMap() {
  if (!mapElement.value || map) return

  map = L.map(mapElement.value, {
    scrollWheelZoom: false,
  }).setView(props.center, props.zoom)

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  }).addTo(map)

  markersLayer = L.layerGroup().addTo(map)

  renderMarkers()

  setTimeout(() => {
    map?.invalidateSize()
  }, 100)
}

onMounted(async () => {
  await nextTick()
  createMap()
})

watch(
  () => props.places,
  () => {
    renderMarkers()
  },
  { deep: true },
)

watch(
  () => props.center,
  (newCenter) => {
    if (map && Array.isArray(newCenter)) {
      map.setView(newCenter, props.zoom)
    }
  },
  { deep: true },
)

onBeforeUnmount(() => {
  if (map) {
    map.remove()
    map = null
    markersLayer = null
  }
})
</script>

<template>
  <div class="map-wrapper" :style="{ height }">
    <div ref="mapElement" style="width: 100%; height: 100%"></div>
  </div>
</template>
