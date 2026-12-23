<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import {
  ArrowRight,
  Search,
  Users,
  UserRound,
  ShieldCheck,
  Mail,
  Pencil,
  Trash2,
  X,
  ChevronRight,
  ChevronLeft,
  RefreshCw,
  LockKeyhole,
  AlertCircle,
  CheckCircle2,
} from 'lucide-vue-next'
import { getToken, getCurrentUser } from '../utils/auth'

const router = useRouter()

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

const currentUser = getCurrentUser()

const users = ref([])
const loading = ref(false)
const saving = ref(false)
const deletingId = ref(null)

const searchInput = ref('')
const searchQuery = ref('')

const currentPage = ref(1)
const lastPage = ref(1)
const totalUsers = ref(0)

const selectedUser = ref(null)
const showEditModal = ref(false)

const successMessage = ref('')
const errorMessage = ref('')

const form = ref({
  name: '',
  email: '',
  role: 'user',
  password: '',
  password_confirmation: '',
})

const isEditingOwnAccount = computed(() => {
  return selectedUser.value && Number(selectedUser.value.id) === Number(currentUser?.id)
})

const paginationPages = computed(() => {
  const pages = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(lastPage.value, currentPage.value + 2)

  for (let page = start; page <= end; page++) {
    pages.push(page)
  }

  return pages
})

function getHeaders(json = true) {
  const token = getToken()

  const headers = {
    Accept: 'application/json',
  }

  if (json) {
    headers['Content-Type'] = 'application/json'
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  return headers
}

async function parseResponse(response) {
  const result = await response.json().catch(() => ({}))

  if (!response.ok) {
    if (response.status === 401) {
      router.push('/login')
    }

    if (response.status === 403) {
      throw new Error(result.message || 'ليس لديك صلاحية لتنفيذ هذه العملية.')
    }

    if (result.errors) {
      const firstError = Object.values(result.errors).flat()[0]
      throw new Error(firstError || result.message || 'حدث خطأ في البيانات.')
    }

    throw new Error(result.message || 'حدث خطأ أثناء تنفيذ الطلب.')
  }

  if (result.success === false) {
    throw new Error(result.message || 'تعذر تنفيذ العملية.')
  }

  return result
}

function clearMessages() {
  successMessage.value = ''
  errorMessage.value = ''
}

async function fetchUsers(page = 1) {
  loading.value = true
  clearMessages()

  try {
    const params = new URLSearchParams({
      page: String(page),
    })

    if (searchQuery.value.trim()) {
      params.set('search', searchQuery.value.trim())
    }

    const response = await fetch(`${API_BASE_URL}/admin/users?${params.toString()}`, {
      method: 'GET',
      headers: getHeaders(false),
    })

    const result = await parseResponse(response)
    const pagination = result.data

    users.value = Array.isArray(pagination.data) ? pagination.data : []
    currentPage.value = pagination.current_page || 1
    lastPage.value = pagination.last_page || 1
    totalUsers.value = pagination.total || 0
  } catch (error) {
    users.value = []
    errorMessage.value = error.message || 'تعذر تحميل حسابات المستخدمين.'
  } finally {
    loading.value = false
  }
}

function searchUsers() {
  searchQuery.value = searchInput.value.trim()
  fetchUsers(1)
}

function resetSearch() {
  searchInput.value = ''
  searchQuery.value = ''
  fetchUsers(1)
}

function changePage(page) {
  if (page < 1 || page > lastPage.value || page === currentPage.value || loading.value) {
    return
  }

  fetchUsers(page)
}

function openEditModal(user) {
  clearMessages()

  selectedUser.value = user

  form.value = {
    name: user.name || '',
    email: user.email || '',
    role: user.role || 'user',
    password: '',
    password_confirmation: '',
  }

  showEditModal.value = true
}

function closeEditModal() {
  if (saving.value) return

  showEditModal.value = false
  selectedUser.value = null
}

async function saveUser() {
  if (!selectedUser.value || saving.value) return

  clearMessages()

  if (!form.value.name.trim()) {
    errorMessage.value = 'يرجى إدخال اسم المستخدم.'
    return
  }

  if (!form.value.email.trim()) {
    errorMessage.value = 'يرجى إدخال البريد الإلكتروني.'
    return
  }

  if (form.value.password) {
    if (form.value.password.length < 8) {
      errorMessage.value = 'كلمة المرور يجب ألا تقل عن 8 أحرف.'
      return
    }

    if (form.value.password !== form.value.password_confirmation) {
      errorMessage.value = 'تأكيد كلمة المرور غير متطابق.'
      return
    }
  }

  const payload = {
    name: form.value.name.trim(),
    email: form.value.email.trim(),
    role: form.value.role,
  }

  if (form.value.password) {
    payload.password = form.value.password
    payload.password_confirmation = form.value.password_confirmation
  }

  saving.value = true

  try {
    const response = await fetch(`${API_BASE_URL}/admin/users/${selectedUser.value.id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    })

    const result = await parseResponse(response)

    successMessage.value = result.message || 'تم تعديل بيانات المستخدم بنجاح.'
    showEditModal.value = false
    selectedUser.value = null

    await fetchUsers(currentPage.value)
    successMessage.value = result.message || 'تم تعديل بيانات المستخدم بنجاح.'
  } catch (error) {
    errorMessage.value = error.message || 'تعذر تعديل بيانات المستخدم.'
  } finally {
    saving.value = false
  }
}

async function deleteUser(user) {
  clearMessages()

  if (Number(user.id) === Number(currentUser?.id)) {
    errorMessage.value = 'لا يمكنك حذف حسابك الحالي.'
    return
  }

  const confirmed = window.confirm(
    `هل أنت متأكد من حذف حساب "${user.name}"؟\n\nسيتم حذف الحساب وبياناته المرتبطة، ولا يمكن التراجع عن هذه العملية.`,
  )

  if (!confirmed) return

  deletingId.value = user.id

  try {
    const response = await fetch(`${API_BASE_URL}/admin/users/${user.id}`, {
      method: 'DELETE',
      headers: getHeaders(false),
    })

    const result = await parseResponse(response)

    successMessage.value = result.message || 'تم حذف الحساب بنجاح.'

    const targetPage =
      users.value.length === 1 && currentPage.value > 1 ? currentPage.value - 1 : currentPage.value

    await fetchUsers(targetPage)
    successMessage.value = result.message || 'تم حذف الحساب بنجاح.'
  } catch (error) {
    errorMessage.value = error.message || 'تعذر حذف الحساب.'
  } finally {
    deletingId.value = null
  }
}

function goToDashboard() {
  router.push('/admin')
}

onMounted(() => {
  fetchUsers(1)
})
</script>

<template>
  <div class="min-h-screen bg-[#F5F3EE]" dir="rtl">
    <!-- Header -->
    <header
      class="sticky top-0 z-30 border-b border-[#E8E5DC] bg-[#F5F3EE]/95 px-5 py-4 backdrop-blur-md md:px-9"
    >
      <div class="mx-auto flex max-w-[1500px] items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <button
            type="button"
            @click="goToDashboard"
            class="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E1D7] bg-white text-[#183D30] transition hover:bg-[#E8F1EB]"
            aria-label="العودة إلى لوحة التحكم"
          >
            <ArrowRight :size="19" />
          </button>

          <div>
            <p class="text-xs text-gray-500">لوحة الإدارة / المستخدمون</p>
            <h1 class="mt-1 text-lg font-extrabold text-[#183D30]">إدارة المستخدمين</h1>
          </div>
        </div>

        <div
          class="flex h-11 w-11 items-center justify-center rounded-xl bg-[#183D30] text-[#D6B65B]"
        >
          <Users :size="22" />
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-[1500px] px-5 py-8 md:px-9 md:py-10">
      <!-- Page Introduction -->
      <section class="mb-8">
        <div class="mb-2 flex items-center gap-2">
          <span class="h-1 w-7 rounded-full bg-[#A6192E]"></span>
          <p class="text-[11px] font-bold tracking-wider text-[#A47A16]">ACCOUNT MANAGEMENT</p>
        </div>

        <h2 class="text-2xl font-black text-[#183D30] md:text-3xl">إدارة حسابات الموقع</h2>

        <p class="mt-3 max-w-2xl text-sm leading-7 text-gray-500">
          يمكنك استعراض حسابات المستخدمين، والبحث عنها، وتعديل بياناتها وصلاحياتها، أو حذف الحسابات
          عند الحاجة.
        </p>
      </section>

      <!-- Summary -->
      <section class="mb-7 grid gap-4 sm:grid-cols-2">
        <div
          class="flex items-center gap-4 rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm"
        >
          <div
            class="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8F1EB] text-[#176B45]"
          >
            <Users :size="23" />
          </div>

          <div>
            <p class="text-xs font-medium text-gray-500">إجمالي الحسابات</p>
            <p class="mt-1 text-2xl font-black text-[#183D30]">
              {{ totalUsers }}
            </p>
          </div>
        </div>

        <div
          class="flex items-center gap-4 rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm"
        >
          <div
            class="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5EEDC] text-[#A47A16]"
          >
            <UserRound :size="23" />
          </div>

          <div>
            <p class="text-xs font-medium text-gray-500">الحسابات المعروضة</p>
            <p class="mt-1 text-2xl font-black text-[#183D30]">
              {{ users.length }}
            </p>
          </div>
        </div>
      </section>

      <!-- Notifications -->
      <div
        v-if="successMessage"
        class="mb-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
      >
        <CheckCircle2 :size="19" class="mt-0.5 shrink-0" />
        <p>{{ successMessage }}</p>
        <button
          type="button"
          @click="successMessage = ''"
          class="mr-auto"
          aria-label="إغلاق الرسالة"
        >
          <X :size="17" />
        </button>
      </div>

      <div
        v-if="errorMessage"
        class="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
      >
        <AlertCircle :size="19" class="mt-0.5 shrink-0" />
        <p>{{ errorMessage }}</p>
        <button type="button" @click="errorMessage = ''" class="mr-auto" aria-label="إغلاق الرسالة">
          <X :size="17" />
        </button>
      </div>

      <!-- Users Table -->
      <section class="overflow-hidden rounded-2xl border border-[#E8E5DC] bg-white shadow-sm">
        <div
          class="flex flex-col justify-between gap-4 border-b border-[#EEECE6] p-5 md:flex-row md:items-center md:px-6"
        >
          <div>
            <h3 class="font-extrabold text-[#183D30]">قائمة المستخدمين</h3>
            <p class="mt-1 text-xs text-gray-500">ابحث عن الحساب الذي تريد إدارته.</p>
          </div>

          <form class="flex w-full gap-2 md:max-w-md" @submit.prevent="searchUsers">
            <div class="relative flex-1">
              <Search :size="18" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />

              <input
                v-model="searchInput"
                type="search"
                placeholder="ابحث بالاسم أو البريد الإلكتروني..."
                class="w-full rounded-xl border border-[#E5E1D7] bg-[#FAF9F6] py-3 pr-10 pl-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10"
              />
            </div>

            <button
              type="submit"
              :disabled="loading"
              class="rounded-xl bg-[#183D30] px-5 text-sm font-bold text-white transition hover:bg-[#176B45] disabled:opacity-50"
            >
              بحث
            </button>

            <button
              v-if="searchQuery"
              type="button"
              @click="resetSearch"
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E5E1D7] text-gray-500 transition hover:bg-gray-100"
              aria-label="إلغاء البحث"
            >
              <X :size="18" />
            </button>
          </form>
        </div>

        <!-- Loading -->
        <div v-if="loading" class="flex min-h-[250px] flex-col items-center justify-center gap-3">
          <RefreshCw :size="27" class="animate-spin text-[#176B45]" />
          <p class="text-sm text-gray-500">جارٍ تحميل حسابات المستخدمين...</p>
        </div>

        <!-- Empty State -->
        <div
          v-else-if="users.length === 0"
          class="flex min-h-[280px] flex-col items-center justify-center px-5 text-center"
        >
          <div
            class="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F1EB] text-[#176B45]"
          >
            <Users :size="30" />
          </div>

          <h4 class="font-bold text-[#183D30]">لا توجد حسابات</h4>

          <p class="mt-2 max-w-sm text-sm leading-6 text-gray-500">
            {{
              searchQuery
                ? 'لم يتم العثور على حسابات تطابق عبارة البحث.'
                : 'لا توجد حسابات مستخدمين لعرضها حاليًا.'
            }}
          </p>

          <button
            v-if="searchQuery"
            type="button"
            @click="resetSearch"
            class="mt-5 rounded-lg bg-[#183D30] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#176B45]"
          >
            عرض جميع الحسابات
          </button>
        </div>

        <!-- Desktop Table -->
        <div v-else class="hidden overflow-x-auto md:block">
          <table class="w-full min-w-[750px] text-right">
            <thead>
              <tr class="bg-[#F8F7F3] text-xs font-bold text-gray-500">
                <th class="px-6 py-4">المستخدم</th>
                <th class="px-6 py-4">البريد الإلكتروني</th>
                <th class="px-6 py-4">نوع الحساب</th>
                <th class="px-6 py-4">تاريخ التسجيل</th>
                <th class="px-6 py-4 text-center">الإجراءات</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="user in users"
                :key="user.id"
                class="border-t border-[#F0EEE8] transition hover:bg-[#FAF9F6]"
              >
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div
                      class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      :class="
                        user.role === 'admin'
                          ? 'bg-[#F5EEDC] text-[#A47A16]'
                          : 'bg-[#E8F1EB] text-[#176B45]'
                      "
                    >
                      <ShieldCheck v-if="user.role === 'admin'" :size="19" />
                      <UserRound v-else :size="19" />
                    </div>

                    <div>
                      <p class="text-sm font-bold text-[#183D30]">
                        {{ user.name }}
                      </p>
                      <p class="mt-1 text-[10px] text-gray-400">رقم الحساب: #{{ user.id }}</p>
                    </div>
                  </div>
                </td>

                <td class="px-6 py-4">
                  <span class="text-sm text-gray-600">{{ user.email }}</span>
                </td>

                <td class="px-6 py-4">
                  <span
                    class="inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold"
                    :class="
                      user.role === 'admin'
                        ? 'bg-[#F5EEDC] text-[#8B6914]'
                        : 'bg-[#E8F1EB] text-[#176B45]'
                    "
                  >
                    {{ user.role === 'admin' ? 'مدير' : 'مستخدم' }}
                  </span>
                </td>

                <td class="px-6 py-4 text-xs text-gray-500">
                  {{ user.created_at ? new Date(user.created_at).toLocaleDateString('ar') : '—' }}
                </td>

                <td class="px-6 py-4">
                  <div class="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      @click="openEditModal(user)"
                      class="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E8F1EB] text-[#176B45] transition hover:bg-[#176B45] hover:text-white"
                      title="تعديل المستخدم"
                    >
                      <Pencil :size="16" />
                    </button>

                    <button
                      type="button"
                      :disabled="
                        Number(user.id) === Number(currentUser?.id) || deletingId === user.id
                      "
                      @click="deleteUser(user)"
                      class="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F6E9E8] text-[#A6192E] transition hover:bg-[#A6192E] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                      title="حذف المستخدم"
                    >
                      <RefreshCw v-if="deletingId === user.id" :size="16" class="animate-spin" />
                      <Trash2 v-else :size="16" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Mobile Cards -->
        <div v-if="!loading && users.length" class="divide-y divide-[#F0EEE8] md:hidden">
          <article v-for="user in users" :key="user.id" class="p-5">
            <div class="flex items-start gap-3">
              <div
                class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                :class="
                  user.role === 'admin'
                    ? 'bg-[#F5EEDC] text-[#A47A16]'
                    : 'bg-[#E8F1EB] text-[#176B45]'
                "
              >
                <ShieldCheck v-if="user.role === 'admin'" :size="20" />
                <UserRound v-else :size="20" />
              </div>

              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h4 class="truncate text-sm font-bold text-[#183D30]">
                    {{ user.name }}
                  </h4>

                  <span
                    class="rounded-full px-2.5 py-1 text-[10px] font-bold"
                    :class="
                      user.role === 'admin'
                        ? 'bg-[#F5EEDC] text-[#8B6914]'
                        : 'bg-[#E8F1EB] text-[#176B45]'
                    "
                  >
                    {{ user.role === 'admin' ? 'مدير' : 'مستخدم' }}
                  </span>
                </div>

                <p class="mt-2 flex items-center gap-2 break-all text-xs text-gray-500">
                  <Mail :size="14" class="shrink-0" />
                  {{ user.email }}
                </p>

                <p class="mt-2 text-[11px] text-gray-400">رقم الحساب: #{{ user.id }}</p>

                <div class="mt-4 flex gap-2">
                  <button
                    type="button"
                    @click="openEditModal(user)"
                    class="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#E8F1EB] px-3 py-2.5 text-xs font-bold text-[#176B45]"
                  >
                    <Pencil :size="15" />
                    تعديل
                  </button>

                  <button
                    type="button"
                    :disabled="
                      Number(user.id) === Number(currentUser?.id) || deletingId === user.id
                    "
                    @click="deleteUser(user)"
                    class="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#F6E9E8] px-3 py-2.5 text-xs font-bold text-[#A6192E] disabled:opacity-30"
                  >
                    <Trash2 :size="15" />
                    حذف
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>

        <!-- Pagination -->
        <div
          v-if="!loading && lastPage > 1"
          class="flex flex-wrap items-center justify-between gap-4 border-t border-[#EEECE6] px-5 py-5 md:px-6"
        >
          <p class="text-xs text-gray-500">الصفحة {{ currentPage }} من {{ lastPage }}</p>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              :disabled="currentPage === 1"
              @click="changePage(currentPage - 1)"
              class="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E1D7] text-gray-600 transition hover:bg-[#E8F1EB] disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="الصفحة السابقة"
            >
              <ChevronRight :size="18" />
            </button>

            <button
              v-for="page in paginationPages"
              :key="page"
              type="button"
              @click="changePage(page)"
              class="h-9 min-w-9 rounded-lg px-2 text-xs font-bold transition"
              :class="
                currentPage === page
                  ? 'bg-[#183D30] text-white'
                  : 'border border-[#E5E1D7] text-gray-600 hover:bg-[#E8F1EB]'
              "
            >
              {{ page }}
            </button>

            <button
              type="button"
              :disabled="currentPage === lastPage"
              @click="changePage(currentPage + 1)"
              class="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E1D7] text-gray-600 transition hover:bg-[#E8F1EB] disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="الصفحة التالية"
            >
              <ChevronLeft :size="18" />
            </button>
          </div>
        </div>
      </section>

      <p class="mt-5 text-center text-[11px] text-gray-400">
        Discover Palestine — إدارة حسابات المستخدمين
      </p>
    </main>

    <!-- Edit Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="showEditModal"
          class="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm"
          @click.self="closeEditModal"
        >
          <section
            class="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            dir="rtl"
          >
            <div class="flex items-center justify-between bg-[#183D30] px-6 py-5 text-white">
              <div class="flex items-center gap-3">
                <div
                  class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#D6B65B]"
                >
                  <Pencil :size="19" />
                </div>

                <div>
                  <h3 class="font-extrabold">تعديل بيانات المستخدم</h3>
                  <p class="mt-1 text-[11px] text-white/60">تحديث بيانات وصلاحيات الحساب</p>
                </div>
              </div>

              <button
                type="button"
                @click="closeEditModal"
                :disabled="saving"
                class="rounded-lg p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
                aria-label="إغلاق"
              >
                <X :size="20" />
              </button>
            </div>

            <form class="space-y-5 p-6" @submit.prevent="saveUser">
              <div>
                <label class="mb-2 block text-xs font-bold text-[#183D30]"> اسم المستخدم </label>

                <div class="relative">
                  <UserRound
                    :size="17"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    v-model="form.name"
                    type="text"
                    maxlength="150"
                    required
                    class="w-full rounded-xl border border-[#E5E1D7] bg-[#FAF9F6] py-3 pr-10 pl-4 text-sm outline-none focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10"
                    placeholder="أدخل اسم المستخدم"
                  />
                </div>
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-[#183D30]">
                  البريد الإلكتروني
                </label>

                <div class="relative">
                  <Mail
                    :size="17"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    v-model="form.email"
                    type="email"
                    maxlength="255"
                    required
                    class="w-full rounded-xl border border-[#E5E1D7] bg-[#FAF9F6] py-3 pr-10 pl-4 text-sm outline-none focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10"
                    placeholder="example@email.com"
                  />
                </div>
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-[#183D30]"> نوع الحساب </label>

                <select
                  v-model="form.role"
                  required
                  class="w-full rounded-xl border border-[#E5E1D7] bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10"
                >
                  <option value="user">مستخدم عادي</option>
                  <option value="admin">مدير</option>
                </select>

                <p v-if="isEditingOwnAccount" class="mt-2 text-[11px] leading-5 text-[#A47A16]">
                  أنت تعدّل حسابك الحالي. لا تغيّر صلاحياته إلا إذا كنت متأكدًا من وجود مدير آخر.
                </p>
              </div>

              <div class="border-t border-[#EEECE6] pt-5">
                <div class="mb-3 flex items-center gap-2">
                  <LockKeyhole :size="17" class="text-[#A47A16]" />

                  <h4 class="text-sm font-bold text-[#183D30]">تغيير كلمة المرور</h4>

                  <span class="text-[10px] text-gray-400">(اختياري)</span>
                </div>

                <p class="mb-4 text-xs leading-6 text-gray-500">
                  اتركي الحقلين فارغين إذا كنت لا تريد تغيير كلمة المرور.
                </p>

                <div class="space-y-3">
                  <input
                    v-model="form.password"
                    type="password"
                    autocomplete="new-password"
                    minlength="8"
                    class="w-full rounded-xl border border-[#E5E1D7] bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#176B45]"
                    placeholder="كلمة المرور الجديدة"
                  />

                  <input
                    v-model="form.password_confirmation"
                    type="password"
                    autocomplete="new-password"
                    minlength="8"
                    class="w-full rounded-xl border border-[#E5E1D7] bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#176B45]"
                    placeholder="تأكيد كلمة المرور الجديدة"
                  />
                </div>
              </div>

              <div class="flex flex-col-reverse gap-3 border-t border-[#EEECE6] pt-5 sm:flex-row">
                <button
                  type="button"
                  @click="closeEditModal"
                  :disabled="saving"
                  class="flex-1 rounded-xl border border-[#E5E1D7] px-5 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  إلغاء
                </button>

                <button
                  type="submit"
                  :disabled="saving"
                  class="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#183D30] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#176B45] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw v-if="saving" :size="17" class="animate-spin" />
                  <CheckCircle2 v-else :size="17" />

                  {{ saving ? 'جارٍ الحفظ...' : 'حفظ التعديلات' }}
                </button>
              </div>
            </form>
          </section>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active section,
.modal-leave-active section {
  transition: transform 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from section,
.modal-leave-to section {
  transform: translateY(12px) scale(0.98);
}
</style>
