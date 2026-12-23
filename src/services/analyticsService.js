import { getToken } from '../utils/auth'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

const VISITOR_KEY = 'discoverPalestineVisitorId'
const ANALYTICS_SESSION_KEY = 'discoverPalestineAnalyticsSessionId'

function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`
}

function getVisitorId() {
  let visitorId = localStorage.getItem(VISITOR_KEY)

  if (!visitorId) {
    visitorId = createId()
    localStorage.setItem(VISITOR_KEY, visitorId)
  }

  return visitorId
}

function getAnalyticsSessionId() {
  let sessionId = sessionStorage.getItem(ANALYTICS_SESSION_KEY)

  if (!sessionId) {
    sessionId = createId()
    sessionStorage.setItem(ANALYTICS_SESSION_KEY, sessionId)
  }

  return sessionId
}

export async function trackPageView(pageType, pageSlug) {
  if (!pageType || !pageSlug) return null

  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  }

  const token = getToken()

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  try {
    const response = await fetch(`${API_BASE_URL}/analytics/track`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        visitor_id: getVisitorId(),
        session_id: getAnalyticsSessionId(),
        page_type: pageType,
        page_slug: pageSlug,
      }),
    })

    if (!response.ok) {
      console.error('Analytics tracking failed:', response.status)
      return null
    }

    return await response.json()
  } catch (error) {
    console.error('Analytics connection error:', error)
    return null
  }
}

/**
 * جلب إحصائيات الموقع للمدير.
 */
export async function fetchAnalytics(period = 30) {
  const token = getToken()

  if (!token) {
    throw new Error('يجب تسجيل الدخول بحساب المدير.')
  }

  const response = await fetch(
    `${API_BASE_URL}/admin/analytics?period=${encodeURIComponent(period)}`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    },
  )

  const result = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(result.message || 'تعذر تحميل إحصائيات الموقع.')
  }

  if (!result.success || !result.data) {
    throw new Error('استجابة الإحصائيات غير صالحة.')
  }

  return result.data
}
