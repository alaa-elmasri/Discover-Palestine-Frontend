import { API_BASE_URL } from '../services/apiConfig'

const SESSION_KEY = 'discoverPalestineSession'

// قراءة جلسة المستخدم الخاصة بالتبويب الحالي
function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null')
  } catch {
    sessionStorage.removeItem(SESSION_KEY)
    return null
  }
}

// حفظ جلسة المستخدم والتوكن في التبويب الحالي
function saveSession(data) {
  const session = {
    user: data.user,
    token: data.token,
  }

  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

// إرسال الطلبات إلى Laravel API باستخدام توكن التبويب الحالي
async function apiRequest(endpoint, options = {}) {
  const session = readSession()

  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (session?.token) {
    headers.Authorization = `Bearer ${session.token}`
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  const result = await response.json().catch(() => ({}))

  if (!response.ok) {
    const validationErrors = result.errors ? Object.values(result.errors).flat().join('\n') : ''

    throw new Error(validationErrors || result.message || 'حدث خطأ أثناء الاتصال بالخادم.')
  }

  return result
}

// إنشاء حساب مستخدم
export async function registerUser(name, email, password, confirmPassword) {
  const result = await apiRequest('/register', {
    method: 'POST',
    body: JSON.stringify({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      password_confirmation: confirmPassword,
    }),
  })

  const session = saveSession(result.data)

  return {
    success: true,
    message: result.message,
    user: session.user,
  }
}

// تسجيل دخول المستخدم
export async function loginUser(email, password) {
  const result = await apiRequest('/login', {
    method: 'POST',
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
    }),
  })

  const session = saveSession(result.data)

  return {
    success: true,
    message: result.message,
    user: session.user,
  }
}

// تسجيل دخول المدير
export async function loginAdmin(email, password) {
  const result = await loginUser(email, password)

  if (result.user.role !== 'admin') {
    sessionStorage.removeItem(SESSION_KEY)

    return {
      success: false,
      message: 'هذا الحساب لا يمتلك صلاحيات المدير.',
    }
  }

  return result
}

// جلب الحساب المسجل دخوله في التبويب الحالي
export function getCurrentUser() {
  return readSession()?.user || null
}

// جلب التوكن الخاص بالتبويب الحالي
export function getToken() {
  return readSession()?.token || null
}

// التحقق من المستخدم من خلال Laravel
export async function fetchCurrentUser() {
  const session = readSession()

  if (!session?.token) {
    return null
  }

  try {
    const result = await apiRequest('/me')

    const updatedSession = {
      user: result.data,
      token: session.token,
    }

    sessionStorage.setItem(SESSION_KEY, JSON.stringify(updatedSession))

    return updatedSession.user
  } catch {
    sessionStorage.removeItem(SESSION_KEY)
    return null
  }
}

// تسجيل الخروج من Laravel
export async function logout() {
  try {
    if (getToken()) {
      await apiRequest('/logout', {
        method: 'POST',
      })
    }
  } finally {
    sessionStorage.removeItem(SESSION_KEY)
  }
}
