import { reactive, watch } from 'vue'

const originalClothing = [
  {
    id: 1,
    name: 'الثوب الفلسطيني المطرز',
    nameEn: 'Palestinian Embroidered Dress',
    slug: 'palestinian-embroidered-dress',
    category: 'أزياء تراثية',
    categoryEn: 'Traditional Attire',
    region: 'فلسطين',
    regionEn: 'Palestine',
    shortDescription:
      'ثوب يحمل بين خيوطه حكاية الأرض والهوية، ويجسد جمال التطريز الفلسطيني الأصيل.',
    shortDescriptionEn:
      'A dress that carries the story of the land and identity in its threads, embodying the beauty of authentic Palestinian embroidery.',
    description:
      'يُعد الثوب الفلسطيني المطرز من أبرز مظاهر التراث الشعبي والهوية الثقافية في فلسطين. فهو ليس مجرد قطعة من الملابس، بل حكاية فنية تنسجها الأيدي الفلسطينية غرزةً بعد غرزة. تتزين أثوابه بزخارف وتطريزات يدوية تتنوع في أشكالها وألوانها، وتعكس الذوق الفني والمهارة التي توارثتها النساء عبر الأجيال. وتحمل تفاصيل الثوب قيمة تراثية خاصة، إذ ترتبط الأزياء التقليدية بالمناسبات الاجتماعية والذاكرة الشعبية والانتماء إلى الأرض.',
    descriptionEn:
      'The Palestinian embroidered dress is one of the most prominent expressions of Palestinian folk heritage and cultural identity. It is not merely a piece of clothing, but an artistic story woven by Palestinian hands, stitch by stitch. Its garments are adorned with handmade patterns and embroidery that vary in shapes and colors, reflecting the artistic taste and skills passed down by women through generations. The details of the dress carry a special heritage value, as traditional clothing is connected to social occasions, collective memory, and a sense of belonging to the land.',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/A%20hand-embroidered%20Palestinian%20dress2.jpg?width=1000',
    featured: true,
  },
  {
    id: 2,
    name: 'ثوب رام الله',
    nameEn: 'Ramallah Dress',
    slug: 'ramallah-dress',
    category: 'ثوب تقليدي',
    categoryEn: 'Traditional Dress',
    region: 'رام الله',
    regionEn: 'Ramallah',
    shortDescription: 'أناقة تراثية من رام الله، تتميز بتفاصيلها المطرزة التي تعكس أصالة المنطقة.',
    shortDescriptionEn:
      'A traditional expression of elegance from Ramallah, distinguished by embroidered details that reflect the authenticity of the region.',
    description:
      'يمثل ثوب رام الله جانبًا مميزًا من تاريخ الأزياء الفلسطينية التقليدية. ويعبر تصميمه وتطريزه عن الذوق الشعبي الذي تميزت به نساء المنطقة، حيث تتداخل الألوان والزخارف في تفاصيل تمنح الثوب طابعًا خاصًا. وتظهر قيمة هذا الزي في ارتباطه بالهوية المحلية والعادات الاجتماعية، كما يعكس مهارة التطريز اليدوي الذي حافظت عليه الأجيال بوصفه فنًا تراثيًا ينتقل من الأم إلى الابنة.',
    descriptionEn:
      'The Ramallah dress represents a distinctive aspect of the history of traditional Palestinian clothing. Its design and embroidery express the folk taste that characterized the women of the region, where colors and patterns come together in details that give the dress a unique character. The value of this attire is reflected in its connection to local identity and social customs. It also demonstrates the skill of hand embroidery, which generations have preserved as a heritage art passed down from mother to daughter.',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Ramallah%20Dress%20%28Palestinian%20Thobe%29.jpg?width=1000',
    featured: true,
  },
  {
    id: 3,
    name: 'ثوب بيت لحم',
    nameEn: 'Bethlehem Dress',
    slug: 'bethlehem-dress',
    category: 'ثوب تقليدي',
    categoryEn: 'Traditional Dress',
    region: 'بيت لحم',
    regionEn: 'Bethlehem',
    shortDescription: 'ثوب تراثي من بيت لحم، يجمع بين جمال التصميم ودقة الزخارف الفلسطينية.',
    shortDescriptionEn:
      'A heritage dress from Bethlehem that combines beautiful design with the fine detail of Palestinian patterns.',
    description:
      'يُعرف ثوب بيت لحم بمكانته المميزة ضمن الأزياء الفلسطينية التقليدية، فهو يعبر عن الذوق الفني والحرفية التي اشتهرت بها المنطقة. وتمنحه تفاصيل التطريز والزخارف مظهرًا غنيًا يجمع بين الأناقة والأصالة، كما تكشف كل قطعة عن جانب من المهارة اليدوية والاهتمام بالتفاصيل. وقد ارتبط هذا الزي بالمناسبات الاجتماعية والتراث الشعبي، ليبقى شاهدًا على جمال الأزياء التي حافظت عليها النساء الفلسطينيات عبر الزمن.',
    descriptionEn:
      'The Bethlehem dress is known for its distinctive place among traditional Palestinian garments, expressing the artistic taste and craftsmanship for which the region became renowned. Its embroidery and decorative details give it a rich appearance that combines elegance and authenticity. Each piece also reveals aspects of handmade skill and attention to detail. This attire has been associated with social occasions and folk heritage, remaining a testament to the beauty of the garments that Palestinian women have preserved over time.',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Bethlehem%20Dress%20%28Palestinian%20Thobe%29-2.jpg?width=1000',
    featured: true,
  },
  {
    id: 4,
    name: 'الثوب المجدلاوي',
    nameEn: 'Majdali Dress',
    slug: 'majdali-dress',
    category: 'ثوب تقليدي',
    categoryEn: 'Traditional Dress',
    region: 'المجدل',
    regionEn: 'Al-Majdal',
    shortDescription: 'زي تراثي يرتبط بالمجدل، ويحفظ ملامح من تاريخ النسيج والأزياء الفلسطينية.',
    shortDescriptionEn:
      'A heritage garment associated with Al-Majdal, preserving aspects of the history of Palestinian textiles and clothing.',
    description:
      'يحمل الثوب المجدلاوي اسم مدينة المجدل، ويرتبط بتاريخها العريق في صناعة النسيج والأزياء التقليدية. ويعكس هذا الزي جانبًا من الحياة الشعبية الفلسطينية، حيث تتجلى قيمة الملابس في خاماتها وتفاصيلها وطريقة صناعتها. كما يمثل جزءًا من الذاكرة التراثية للمدينة، ويذكّر بما امتلكته فلسطين من تنوع في الحرف والمهارات الفنية التي شكلت ملامح هويتها الثقافية.',
    descriptionEn:
      'The Majdali dress takes its name from the city of Al-Majdal and is connected to the city’s long history of textile production and traditional clothing. This garment reflects an aspect of Palestinian folk life, where the value of clothing is expressed through its materials, details, and methods of production. It is also part of the city’s heritage memory and recalls the diversity of crafts and artistic skills that Palestine possessed and that helped shape its cultural identity.',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Traditional%20Palestinian%20dress.jpg?width=1000',
    featured: true,
  },
  {
    id: 5,
    name: 'الكوفية الفلسطينية',
    nameEn: 'Palestinian Keffiyeh',
    slug: 'palestinian-keffiyeh',
    category: 'لباس شعبي',
    categoryEn: 'Traditional Folk Attire',
    region: 'فلسطين',
    regionEn: 'Palestine',
    shortDescription: 'رمز فلسطيني حاضر في الذاكرة والوجدان، بنقوشه المميزة ودلالاته الوطنية.',
    shortDescriptionEn:
      'A Palestinian symbol deeply rooted in memory and identity, recognized for its distinctive patterns and national significance.',
    description:
      'تُعد الكوفية الفلسطينية من أشهر رموز التراث والهوية الوطنية. تتميز بنقوشها المتوارثة التي جعلتها قطعة معروفة داخل فلسطين وخارجها، ولم تعد مجرد غطاء للرأس، بل أصبحت علامة ترتبط بالانتماء والذاكرة الشعبية. وقد رافقت الكوفية أجيالًا من الفلسطينيين، وحضرت في الحياة اليومية والمناسبات الوطنية، لتظل رمزًا يعبر عن الارتباط بالأرض والتمسك بالهوية الفلسطينية.',
    descriptionEn:
      'The Palestinian keffiyeh is one of the most famous symbols of heritage and national identity. It is distinguished by its traditional patterns, which have made it recognizable both within Palestine and beyond. It is no longer merely a head covering, but has become a symbol associated with belonging and collective memory. The keffiyeh has accompanied generations of Palestinians and has been present in everyday life and national occasions, remaining a symbol of connection to the land and commitment to Palestinian identity.',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Palestinian%20keffiyeh.jpg?width=1000',
    featured: true,
  },
  {
    id: 6,
    name: 'العباءة الفلسطينية',
    nameEn: 'Palestinian Cloak',
    slug: 'palestinian-cloak',
    category: 'ملابس تقليدية',
    categoryEn: 'Traditional Clothing',
    region: 'فلسطين',
    regionEn: 'Palestine',
    shortDescription: 'عباءة تقليدية تعكس الوقار والأناقة، وتحمل ملامح من الملبس الشعبي الفلسطيني.',
    shortDescriptionEn:
      'A traditional cloak that reflects dignity and elegance while preserving features of Palestinian folk clothing.',
    description:
      'تُعد العباءة الفلسطينية من قطع الملابس التقليدية التي ارتبطت بالمظهر الاجتماعي والأناقة في المجتمع الفلسطيني. وتتميز بطابعها الواسع وانسيابية قماشها، وقد تختلف خاماتها وألوانها وتفاصيلها الزخرفية باختلاف الاستخدام والمنطقة. وكانت تُرتدى فوق الملابس الأخرى، لتجمع بين العملية والمظهر التراثي الأصيل. وتمثل العباءة جزءًا من تنوع الأزياء الفلسطينية التي تعكس العادات الاجتماعية والذوق الشعبي المتوارث.',
    descriptionEn:
      'The Palestinian cloak is one of the traditional garments associated with social appearance and elegance in Palestinian society. It is characterized by its loose design and flowing fabric, while its materials, colors, and decorative details may vary according to its use and region. It was worn over other garments, combining practicality with an authentic traditional appearance. The cloak represents part of the diversity of Palestinian clothing, reflecting social customs and inherited folk taste.',
    image: '',
    featured: true,
  },
]

const STORAGE_KEY = 'discoverPalestineClothing'

// الأوصاف القديمة حتى نحدّثها دون استبدال تعديلات المدير
const oldDescriptions = {
  1: 'الثوب الفلسطيني المطرز من أبرز رموز الهوية والتراث الفلسطيني، ويتميز بالتطريز اليدوي والنقوش الجميلة.',
  2: 'ثوب فلسطيني تقليدي من منطقة رام الله، يتميز بتطريزاته وألوانه التراثية.',
  3: 'من الأثواب الفلسطينية الشهيرة، ويتميز بتفاصيله المطرزة وتصميمه التراثي.',
  4: 'ثوب تراثي ارتبط بمدينة المجدل، ويعكس تنوع الأزياء والتطريز الفلسطيني.',
  5: 'الكوفية الفلسطينية رمز وطني وتراثي، تتميز بنقوشها المعروفة وألوانها المميزة.',
  6: 'العباءة الفلسطينية من الملابس التقليدية التي ارتبطت بالحياة الاجتماعية والتراثية.',
}

function loadClothing() {
  try {
    const savedClothing = localStorage.getItem(STORAGE_KEY)

    if (savedClothing) {
      const parsedClothing = JSON.parse(savedClothing)

      if (Array.isArray(parsedClothing)) {
        return parsedClothing.map((savedItem) => {
          const defaultItem = originalClothing.find((item) => item.id === savedItem.id)

          if (!defaultItem) {
            return {
              ...savedItem,
              shortDescription: savedItem.shortDescription || savedItem.description || '',
            }
          }

          const description =
            savedItem.description === oldDescriptions[savedItem.id]
              ? defaultItem.description
              : savedItem.description || defaultItem.description

          return {
            ...defaultItem,
            ...savedItem,

            // إضافة الترجمات الافتراضية عند عدم وجودها في البيانات المحفوظة.
            nameEn: savedItem.nameEn || defaultItem.nameEn,
            categoryEn: savedItem.categoryEn || defaultItem.categoryEn,
            regionEn: savedItem.regionEn || defaultItem.regionEn,
            shortDescriptionEn: savedItem.shortDescriptionEn || defaultItem.shortDescriptionEn,
            descriptionEn: savedItem.descriptionEn || defaultItem.descriptionEn,

            description,
            shortDescription: savedItem.shortDescription || defaultItem.shortDescription,
          }
        })
      }
    }
  } catch (error) {
    console.error('حدث خطأ أثناء تحميل بيانات الملابس:', error)
  }

  return JSON.parse(JSON.stringify(originalClothing))
}

export const clothing = reactive(loadClothing())

watch(
  clothing,
  (newClothing) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newClothing))
  },
  { deep: true },
)

export function addClothing(item) {
  const newId = clothing.length > 0 ? Math.max(...clothing.map((item) => item.id)) + 1 : 1

  clothing.push({
    shortDescription: item.shortDescription || item.description || '',
    ...item,
    id: newId,
  })
}

export function updateClothing(id, updatedItem) {
  const index = clothing.findIndex((item) => item.id === id)

  if (index !== -1) {
    clothing[index] = {
      ...clothing[index],
      ...updatedItem,
      id,
    }
  }
}

export function deleteClothing(id) {
  const index = clothing.findIndex((item) => item.id === id)

  if (index !== -1) {
    clothing.splice(index, 1)
  }
}
