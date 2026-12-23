<script setup>
import MainNavbar from '../components/layout/MainNavbar.vue'
import MainFooter from '../components/layout/MainFooter.vue'
</script>

<template>
  <div class="min-h-screen bg-[#F8F7F2]" dir="rtl">
    <MainNavbar />

    <main class="flex min-h-[65vh] items-center justify-center px-5 py-16">
      <section
        class="w-full max-w-2xl rounded-3xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm sm:px-12"
      >
        <div class="mb-5 text-8xl font-black text-[#176B45]">404</div>

        <div
          class="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#E8EFEA] text-4xl text-[#176B45]"
        >
          ✦
        </div>

        <h1 class="mb-4 text-2xl font-black text-[#174B35] sm:text-3xl">
          عذرًا، الصفحة غير موجودة!
        </h1>

        <p class="mb-9 leading-8 text-gray-500">
          يبدو أن الصفحة التي تبحث عنها غير موجودة، أو ربما تم نقلها أو حذفها. يمكنك العودة إلى
          الصفحة الرئيسية ومتابعة اكتشاف فلسطين.
        </p>

        <RouterLink
          to="/"
          class="inline-flex items-center justify-center gap-3 rounded-xl bg-[#176B45] px-8 py-4 font-bold text-white transition duration-300 hover:-translate-y-1 hover:bg-[#105437]"
        >
          العودة إلى الصفحة الرئيسية
          <span>←</span>
        </RouterLink>
      </section>
    </main>

    <MainFooter />
  </div>
</template>
