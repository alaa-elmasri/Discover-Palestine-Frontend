import { createI18n } from 'vue-i18n'

const messages = {
  ar: {
    app: {
      name: 'اكتشف فلسطين',
    },

    nav: {
      home: 'الرئيسية',
      cities: 'المدن الفلسطينية',
      landmarks: 'المعالم التاريخية',
      foods: 'الأكلات الشعبية',
      clothing: 'الملابس التراثية',
      handicrafts: 'الحرف اليدوية',
      login: 'تسجيل الدخول',
      switchLanguage: 'English',
      openMenu: 'فتح القائمة',
      closeMenu: 'إغلاق القائمة',
    },

    connection: {
      offline: 'انقطع الاتصال بالإنترنت',
      unstable: 'الاتصال غير مستقر',
      checkInternet: 'يرجى التحقق من اتصالك بالإنترنت.',
      checking: 'جارٍ التحقق من إمكانية الوصول إلى الموقع...',
      serverUnavailable: 'عاد الإنترنت، لكن الموقع لم يستجب بعد. سنحاول الاتصال مجددًا تلقائيًا.',
      retry: 'إعادة المحاولة',
    },

    clothing: {
      heroBadge: 'خيوط تحكي حكاية وطن',
      title: 'الملابس التراثية الفلسطينية',
      heroDescription:
        'اكتشف جمال الأزياء الفلسطينية والتطريزات التقليدية التي تحمل رموز الهوية والانتماء، وتعكس تاريخ كل مدينة وقرية فلسطينية.',
      traditionalFashion: 'الأزياء التراثية',
      traditionalFashionDescription: 'أثواب تقليدية من مختلف المناطق',
      embroidery: 'فن التطريز',
      embroideryDescription: 'نقوش ورموز تحمل الهوية الفلسطينية',
      sectionBadge: 'فن التطريز وجمال التراث',
      sectionTitle: 'اكتشف الأزياء الفلسطينية',
      sectionDescription: 'أزياء تقليدية ونقوش تحكي قصص المناطق الفلسطينية وتاريخها.',
      resultsCount: '{count} نتيجة',
      searchTitle: 'ابحث عن زي تراثي',
      searchPlaceholder: 'اكتب اسم الزي أو المنطقة أو نوع اللباس...',
      loading: 'جاري تحميل الملابس التراثية...',
      errorTitle: 'حدث خطأ أثناء تحميل البيانات',
      retry: 'إعادة المحاولة',
      noSearchResults: 'لم يتم العثور على نتائج',
      noClothing: 'لا توجد ملابس تراثية حاليًا',
      noSearchDescription: 'لم نعثر على زي يطابق بحثك. جرّب كتابة اسم زي أو منطقة أخرى.',
      noClothingDescription: 'ستظهر الملابس التراثية هنا عند نشرها من لوحة الإدارة.',
      showAll: 'عرض جميع الأزياء',
      closingTitle: 'في كل غرزة حكاية، وفي كل ثوب هوية',
      closingDescription:
        'التطريز الفلسطيني ليس مجرد زينة على القماش، بل فن تراثي يعبر عن الذاكرة والانتماء ويحفظ حكايات الأجيال.',
    },
  },

  en: {
    app: {
      name: 'Discover Palestine',
    },

    nav: {
      home: 'Home',
      cities: 'Palestinian Cities',
      landmarks: 'Historical Landmarks',
      foods: 'Traditional Food',
      clothing: 'Traditional Clothing',
      handicrafts: 'Handicrafts',
      login: 'Log In',
      switchLanguage: 'العربية',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
    },

    connection: {
      offline: 'Internet connection lost',
      unstable: 'Connection is unstable',
      checkInternet: 'Please check your internet connection.',
      checking: 'Checking website availability...',
      serverUnavailable:
        'The internet is back, but the website is not responding yet. We will try to reconnect automatically.',
      retry: 'Retry',
    },

    clothing: {
      heroBadge: 'Threads That Tell a Story',
      title: 'Traditional Palestinian Dress',
      heroDescription:
        'Discover the beauty of Palestinian traditional clothing and intricate embroidery that reflects cultural identity, heritage, and the history of Palestinian towns and villages.',
      traditionalFashion: 'Traditional Attire',
      traditionalFashionDescription: 'Traditional garments from across Palestine',
      embroidery: 'The Art of Embroidery',
      embroideryDescription: 'Patterns and symbols that express Palestinian identity',
      sectionBadge: 'The Art of Embroidery and Heritage',
      sectionTitle: 'Explore Palestinian Traditional Dress',
      sectionDescription:
        'Traditional garments and embroidery patterns that tell the stories of Palestinian regions and their history.',
      resultsCount: '{count} results',
      searchTitle: 'Search Traditional Clothing',
      searchPlaceholder: 'Search by garment, region, or clothing type...',
      loading: 'Loading traditional clothing...',
      errorTitle: 'An Error Occurred While Loading Data',
      retry: 'Try Again',
      noSearchResults: 'No Results Found',
      noClothing: 'No Traditional Clothing Available',
      noSearchDescription: 'No garments match your search. Try another garment name or region.',
      noClothingDescription:
        'Traditional clothing will appear here once published by the administrator.',
      showAll: 'Show All Clothing',
      closingTitle: 'Every Stitch Tells a Story, Every Garment Holds an Identity',
      closingDescription:
        'Palestinian embroidery is more than decoration. It is a traditional art form that preserves memory, identity, and the stories of generations.',
    },
  },
}

const i18n = createI18n({
  legacy: false,
  locale: 'ar',
  fallbackLocale: 'ar',
  messages,
})

export default i18n
