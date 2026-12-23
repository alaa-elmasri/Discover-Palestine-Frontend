import { createRouter, createWebHashHistory } from 'vue-router'
import { getCurrentUser, fetchCurrentUser } from '../utils/auth'

const routes = [
  // الصفحات الرئيسية
  {
    path: '/',
    name: 'home',
    component: () => import('../views/HomeView.vue'),
  },
  {
    path: '/cities',
    name: 'cities',
    component: () => import('../views/CitiesView.vue'),
  },
  {
    path: '/landmarks',
    name: 'landmarks',
    component: () => import('../views/LandmarksView.vue'),
  },
  {
    path: '/foods',
    name: 'foods',
    component: () => import('../views/FoodsView.vue'),
  },
  {
    path: '/clothing',
    name: 'clothing',
    component: () => import('../views/ClothingView.vue'),
  },
  {
    path: '/handicrafts',
    name: 'handicrafts',
    component: () => import('../views/HandicraftsView.vue'),
  },

  // تسجيل الدخول
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
  },

  // لوحة الإدارة
  {
    path: '/admin',
    name: 'admin',
    component: () => import('../views/AdminDashboardView.vue'),
    meta: { requiresAdmin: true },
  },
  {
    path: '/admin/analytics',
    name: 'admin-analytics',
    component: () => import('../views/AdminAnalyticsView.vue'),
    meta: { requiresAdmin: true },
  },
  {
    path: '/admin/users',
    name: 'admin-users',
    component: () => import('../views/AdminUsersView.vue'),
    meta: { requiresAdmin: true },
  },
  {
    path: '/admin/cities',
    name: 'admin-cities',
    component: () => import('../views/AdminCitiesView.vue'),
    meta: { requiresAdmin: true },
  },
  {
    path: '/admin/landmarks',
    name: 'admin-landmarks',
    component: () => import('../views/AdminLandmarksView.vue'),
    meta: { requiresAdmin: true },
  },
  {
    path: '/admin/foods',
    name: 'admin-foods',
    component: () => import('../views/AdminFoodsView.vue'),
    meta: { requiresAdmin: true },
  },
  {
    path: '/admin/clothing',
    name: 'admin-clothing',
    component: () => import('../views/AdminClothingView.vue'),
    meta: { requiresAdmin: true },
  },
  {
    path: '/admin/handicrafts',
    name: 'admin-handicrafts',
    component: () => import('../views/AdminHandicraftsView.vue'),
    meta: { requiresAdmin: true },
  },

  // صفحات تفاصيل المحتوى
  {
    path: '/:type/:slug',
    name: 'content-details',
    component: () => import('../views/ContentDetailsView.vue'),
  },

  // صفحة غير موجودة
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../views/NotFoundView.vue'),
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

// حماية صفحات الإدارة والتحقق من صلاحيات المستخدم
router.beforeEach(async (to) => {
  if (!to.meta.requiresAdmin) {
    return true
  }

  let currentUser = getCurrentUser()

  if (currentUser) {
    currentUser = await fetchCurrentUser()
  }

  if (!currentUser) {
    return {
      name: 'login',
      query: {
        redirect: to.fullPath,
      },
    }
  }

  if (currentUser.role !== 'admin') {
    return {
      name: 'home',
    }
  }

  return true
})

export default router
