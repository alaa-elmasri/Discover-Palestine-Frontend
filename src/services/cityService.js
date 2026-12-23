const API_BASE_URL = 'http://127.0.0.1:8000/api'
const SESSION_KEY = 'discoverPalestineSession'

// قراءة توكن المستخدم الحالي
function getAuthToken() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
    return session?.token || null
  } catch {
    return null
  }
}

// إرسال طلب إلى Laravel
async function cityRequest(endpoint, options = {}) {
  const token = getAuthToken()

  if (!token) {
    throw new Error('انتهت جلسة الدخول. يرجى تسجيل الدخول مرة أخرى.')
  }

  const headers = {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
    ...options.headers,
  }

  if (options.body) {
    headers['Content-Type'] = 'application/json'
  }

  let response

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    })
  } catch {
    throw new Error('تعذر الاتصال بخادم Laravel. تأكدي من تشغيل Backend.')
  }

  const result = await response.json().catch(() => ({}))

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('جلسة الدخول غير صالحة. يرجى تسجيل الدخول مجددًا.')
    }

    if (response.status === 403) {
      throw new Error('ليس لديك صلاحية لتنفيذ هذه العملية.')
    }

    const validationErrors = result.errors ? Object.values(result.errors).flat().join('\n') : ''

    throw new Error(
      validationErrors || result.message || `حدث خطأ أثناء تنفيذ الطلب (${response.status}).`,
    )
  }

  return result
}

// جلب جميع المدن للمدير، بما فيها المسودات
export async function fetchAdminCities() {
  const result = await cityRequest('/admin/cities')

  return result.data || []
}

// إضافة مدينة جديدة
export async function createCity(cityData) {
  return await cityRequest('/admin/cities', {
    method: 'POST',
    body: JSON.stringify(cityData),
  })
}

// تعديل مدينة موجودة
export async function updateCity(cityId, cityData) {
  return await cityRequest(`/admin/cities/${cityId}`, {
    method: 'PUT',
    body: JSON.stringify(cityData),
  })
}

// حذف مدينة
export async function deleteCity(cityId) {
  return await cityRequest(`/admin/cities/${cityId}`, {
    method: 'DELETE',
  })
}
