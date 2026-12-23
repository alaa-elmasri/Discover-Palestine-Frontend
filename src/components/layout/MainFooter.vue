<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Mail, Facebook, Instagram, MessageCircle } from 'lucide-vue-next'

const { locale } = useI18n()

const isArabic = computed(() => locale.value === 'ar')
const direction = computed(() => (isArabic.value ? 'rtl' : 'ltr'))

const footerLinks = computed(() => [
  { title: isArabic.value ? 'الرئيسية' : 'Home', to: '/' },
  { title: isArabic.value ? 'المدن الفلسطينية' : 'Palestinian Cities', to: '/cities' },
  { title: isArabic.value ? 'المعالم التاريخية' : 'Historical Landmarks', to: '/landmarks' },
  { title: isArabic.value ? 'الأكلات الشعبية' : 'Traditional Food', to: '/foods' },
  { title: isArabic.value ? 'الملابس التراثية' : 'Traditional Clothing', to: '/clothing' },
  { title: isArabic.value ? 'الحرف اليدوية' : 'Handicrafts', to: '/handicrafts' },
])

const socialLinks = computed(() => [
  {
    title: isArabic.value ? 'البريد الإلكتروني' : 'Email',
    url: 'mailto:contact@example.com',
    icon: Mail,
  },
  {
    title: 'Facebook',
    url: 'https://example.com/facebook',
    icon: Facebook,
  },
  {
    title: 'Instagram',
    url: 'https://example.com/instagram',
    icon: Instagram,
  },
  {
    title: 'WhatsApp',
    url: 'https://example.com/whatsapp',
    icon: MessageCircle,
  },
])

const content = computed(() => ({
  about: isArabic.value
    ? 'منصة ثقافية تهدف إلى التعريف بالتراث الفلسطيني، وإبراز جمال المدن الفلسطينية وتاريخها وهويتها الثقافية.'
    : 'A cultural platform dedicated to introducing Palestinian heritage and highlighting the beauty, history, and cultural identity of Palestinian cities.',

  linksTitle: isArabic.value ? 'روابط الموقع' : 'Quick Links',

  contactTitle: isArabic.value ? 'تواصل معنا' : 'Contact Us',

  contactDescription: isArabic.value
    ? 'نهتم بالتعريف بالتراث الفلسطيني والمحافظة على هويتنا الثقافية، ونسعد بتواصلكم معنا لمشاركة آرائكم واقتراحاتكم، والمساهمة في إبراز جمال فلسطين وتاريخها العريق.'
    : 'We are dedicated to promoting Palestinian heritage and preserving our cultural identity. We welcome your thoughts and suggestions and invite you to help highlight the beauty and rich history of Palestine.',

  slogan: isArabic.value
    ? 'فلسطين أرض التاريخ والحضارة'
    : 'Palestine: A Land of History and Civilization',

  sloganDescription: isArabic.value
    ? 'تراث عريق، وهوية باقية، وحكاية لا تنتهي.'
    : 'A rich heritage, an enduring identity, and a story that never ends.',

  copyright: isArabic.value
    ? 'اكتشف فلسطين. جميع الحقوق محفوظة.'
    : 'Discover Palestine. All rights reserved.',

  bottomDescription: isArabic.value
    ? 'صُنع للتعريف بتراث فلسطين وهويتها الثقافية'
    : 'Created to celebrate Palestinian heritage and cultural identity.',
}))
</script>

<template>
  <footer class="relative overflow-hidden bg-[#123D2B] text-white" :dir="direction">
    <!-- Decorative background -->
    <div
      class="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#D5B77A]/10 blur-3xl"
    ></div>

    <div class="relative mx-auto max-w-7xl px-6 pb-7 pt-14">
      <div class="grid gap-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-16">
        <!-- About and Logo -->
        <div>
          <RouterLink to="/" class="mb-5 inline-flex items-center gap-3">
            <div
              class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#F0DCA8]/40 bg-gradient-to-br from-[#E7CD91] to-[#C29B53] text-2xl font-black text-[#123D2B] shadow-lg"
            >
              {{ isArabic ? 'ف' : 'P' }}
            </div>

            <div>
              <h2 class="text-2xl font-black leading-relaxed text-[#E7CD91]">
                {{ isArabic ? 'اكتشف فلسطين' : 'Discover Palestine' }}
              </h2>

              <p class="text-xs font-semibold tracking-[2px] text-gray-300">DISCOVER PALESTINE</p>
            </div>
          </RouterLink>

          <p class="max-w-sm text-sm leading-8 text-gray-300">
            {{ content.about }}
          </p>

          <div class="mt-6 flex items-center gap-2">
            <span class="h-1.5 w-10 rounded-full bg-[#D5B77A]"></span>
            <span class="h-1.5 w-5 rounded-full bg-white"></span>
            <span class="h-1.5 w-3 rounded-full bg-[#B64B45]"></span>
          </div>
        </div>

        <!-- Links -->
        <div>
          <h3 class="mb-6 text-lg font-bold text-white">
            {{ content.linksTitle }}
          </h3>

          <ul class="grid grid-cols-2 gap-x-5 gap-y-4">
            <li v-for="link in footerLinks" :key="link.to">
              <RouterLink
                :to="link.to"
                class="group flex items-center gap-2 text-sm text-gray-300 transition duration-300 hover:text-[#D5B77A]"
                :class="isArabic ? 'hover:translate-x-[-3px]' : 'hover:translate-x-[3px]'"
              >
                <span
                  class="h-1.5 w-1.5 rounded-full bg-[#D5B77A]/60 transition group-hover:bg-[#D5B77A]"
                ></span>

                {{ link.title }}
              </RouterLink>
            </li>
          </ul>
        </div>

        <!-- Contact -->
        <div>
          <h3 class="mb-6 text-lg font-bold text-white">
            {{ content.contactTitle }}
          </h3>

          <p class="text-sm leading-8 text-gray-300">
            {{ content.contactDescription }}
          </p>

          <!-- Social Media Icons -->
          <div class="mt-6 flex items-center gap-3">
            <a
              v-for="social in socialLinks"
              :key="social.title"
              :href="social.url"
              :aria-label="social.title"
              :title="social.title"
              target="_blank"
              rel="noopener noreferrer"
              class="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#D5B77A] transition duration-300 hover:-translate-y-1 hover:border-[#D5B77A] hover:bg-[#D5B77A] hover:text-[#123D2B]"
            >
              <component :is="social.icon" :size="20" :stroke-width="1.8" />
            </a>
          </div>

          <div class="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
            <p class="text-sm font-semibold text-[#D5B77A]">
              {{ content.slogan }}
            </p>

            <p class="mt-2 text-xs text-gray-400">
              {{ content.sloganDescription }}
            </p>
          </div>
        </div>
      </div>

      <!-- Bottom -->
      <div class="mt-14 border-t border-white/15 pt-6">
        <div
          class="flex flex-col items-center justify-between gap-4 text-center sm:flex-row"
          :class="isArabic ? 'sm:text-right' : 'sm:text-left'"
        >
          <p class="text-xs leading-6 text-gray-400">
            © {{ new Date().getFullYear() }}
            {{ content.copyright }}
          </p>

          <p class="text-xs text-gray-400">
            {{ content.bottomDescription }}
          </p>
        </div>
      </div>
    </div>
  </footer>
</template>
