import { createApp } from 'vue'
import { createPinia } from 'pinia'

// Application
import App from './App.vue'

// Router
import router from './router'

// Internationalization
import i18n from './i18n'

// Global Styles
import './assets/main.css'
import './assets/base.css'

// Initialize Vue Application
const app = createApp(App)

// Register Pinia Store
app.use(createPinia())

// Register Vue Router
app.use(router)

// Register Vue I18n
app.use(i18n)

// Mount Application
app.mount('#app')
