import { reactive, watch } from 'vue'

// الترجمات الإنجليزية والأوصاف العربية الطويلة للمعالم الفلسطينية.
const landmarkTranslations = {
  'al-aqsa-mosque': {
    nameEn: 'Al-Aqsa Mosque',
    cityEn: 'Jerusalem',
    categoryEn: 'Religious and Historical Landmark',
    shortDescriptionEn:
      'One of Jerusalem’s most prominent religious and historical landmarks, featuring historic buildings, prayer halls, and courtyards.',
    descriptionEn: `Al-Aqsa Mosque is one of the most significant religious and historical landmarks in Jerusalem and holds a special place in Palestinian cultural and spiritual heritage. Located within the Old City of Jerusalem, the site includes a collection of historic buildings, prayer halls, courtyards, and architectural features that reflect centuries of history.

The mosque complex is distinguished by its Islamic architecture, spacious courtyards, and historical structures. Its buildings and decorative details represent different periods of Islamic history and reflect the architectural and artistic traditions that have shaped Jerusalem over generations.

Beyond its architectural significance, Al-Aqsa Mosque is an important symbol of Jerusalem's religious, cultural, and historical identity. It remains deeply connected to the collective memory and heritage of the Palestinian people.`,
    fullDescription: `يُعد المسجد الأقصى من أبرز المعالم الدينية والتاريخية في مدينة القدس، ويحتل مكانة خاصة في التراث الثقافي والروحي الفلسطيني. يقع داخل البلدة القديمة في القدس، ويضم مجموعة من المباني التاريخية والمصليات والساحات والعناصر المعمارية التي تعكس قرونًا من التاريخ.

يتميز مجمع المسجد الأقصى بعماراته الإسلامية وساحاته الواسعة ومنشآته التاريخية. وتعكس مبانيه وتفاصيله الزخرفية فترات مختلفة من التاريخ الإسلامي، كما تجسد التقاليد المعمارية والفنية التي أسهمت في تشكيل القدس عبر الأجيال.

وإلى جانب أهميته المعمارية، يُعد المسجد الأقصى رمزًا مهمًا للهوية الدينية والثقافية والتاريخية للقدس. ويرتبط ارتباطًا عميقًا بالذاكرة الجماعية والتراث الثقافي للشعب الفلسطيني.`,
  },

  'church-of-holy-sepulchre': {
    nameEn: 'Church of the Holy Sepulchre',
    cityEn: 'Jerusalem',
    categoryEn: 'Religious and Historical Landmark',
    shortDescriptionEn:
      'A historic church in Jerusalem’s Old City and one of the most important sacred sites in Christianity.',
    descriptionEn: `The Church of the Holy Sepulchre is one of the most important Christian religious sites in the world. It is located in the heart of Jerusalem's Old City and is associated with important traditions concerning the crucifixion, burial, and resurrection of Jesus Christ.

The church is distinguished by its historic architecture, religious chapels, and sacred spaces. Over the centuries, it has undergone several architectural changes and restorations, reflecting the long history of Christian communities in Jerusalem.

The church holds exceptional religious and cultural significance. It continues to attract pilgrims and visitors from around the world and remains an essential part of Jerusalem's spiritual and historical identity.`,
    fullDescription: `تُعد كنيسة القيامة واحدة من أهم المواقع الدينية المسيحية في العالم. تقع في قلب البلدة القديمة في القدس، وترتبط بالتقاليد المسيحية المتعلقة بصلب السيد المسيح ودفنه وقيامته.

تتميز الكنيسة بعمارتها التاريخية ومصلياتها الدينية ومساحاتها المقدسة. وقد شهدت عبر القرون تغييرات معمارية وأعمال ترميم متعددة، تعكس التاريخ الطويل للمجتمعات المسيحية في القدس.

تحظى الكنيسة بأهمية دينية وثقافية استثنائية، ولا تزال تستقطب الحجاج والزوار من مختلف أنحاء العالم، وتبقى جزءًا أساسيًا من الهوية الروحية والتاريخية لمدينة القدس.`,
  },

  'church-of-nativity': {
    nameEn: 'Church of the Nativity',
    cityEn: 'Bethlehem',
    categoryEn: 'Religious and Historical Landmark',
    shortDescriptionEn:
      'A historic church in Bethlehem associated with Christian traditions surrounding the birth of Jesus Christ.',
    descriptionEn: `The Church of the Nativity is one of Bethlehem's most significant historical and religious landmarks. It is traditionally associated with the birthplace of Jesus Christ and holds an important place in Christian religious heritage.

The church is known for its ancient architectural structure, historic entrances, columns, and religious decorations. Its interior includes spaces that reflect different periods of construction and restoration, preserving elements of its long architectural history.

Beyond its religious importance, the Church of the Nativity represents an essential part of Bethlehem's cultural identity and historical heritage. It continues to welcome pilgrims and visitors interested in the history, architecture, and traditions of the city.`,
    fullDescription: `تُعد كنيسة المهد واحدة من أبرز المعالم التاريخية والدينية في مدينة بيت لحم. وترتبط وفقًا للتقاليد المسيحية بمكان ميلاد السيد المسيح، وتحتل مكانة مهمة في التراث الديني المسيحي.

تشتهر الكنيسة ببنيتها المعمارية القديمة ومداخلها التاريخية وأعمدتها وزخارفها الدينية. ويضم داخلها مساحات تعكس مراحل مختلفة من البناء والترميم، وتحافظ على عناصر من تاريخها المعماري الطويل.

وإلى جانب أهميتها الدينية، تمثل كنيسة المهد جزءًا أساسيًا من الهوية الثقافية والتراث التاريخي لمدينة بيت لحم. ولا تزال تستقبل الحجاج والزوار المهتمين بتاريخ المدينة وعمارتها وتقاليدها.`,
  },

  'ibrahimi-mosque': {
    nameEn: 'Ibrahimi Mosque',
    cityEn: 'Hebron',
    categoryEn: 'Religious and Historical Landmark',
    shortDescriptionEn:
      'A prominent religious and historical site in Hebron, distinguished by its historic architecture and religious significance.',
    descriptionEn: `The Ibrahimi Mosque is one of the most prominent religious and historical landmarks in the city of Hebron. It is associated with the history of the prophets and holds great significance in Islamic, Christian, and Jewish religious traditions.

The site is distinguished by its historic stone architecture, large walls, prayer spaces, and architectural details that reflect different historical periods. Its structure preserves important elements of the architectural heritage of Hebron.

The Ibrahimi Mosque is deeply connected to the historical and cultural identity of the city. It represents an important part of Palestine's religious heritage and reflects the long-standing historical significance of Hebron.`,
    fullDescription: `يُعد الحرم الإبراهيمي من أبرز المعالم الدينية والتاريخية في مدينة الخليل. ويرتبط بتاريخ الأنبياء، ويحظى بمكانة كبيرة في التقاليد الدينية الإسلامية والمسيحية واليهودية.

يتميز الموقع بعماراته الحجرية التاريخية وأسـواره الكبيرة ومساحات الصلاة وتفاصيله المعمارية التي تعكس فترات تاريخية مختلفة. كما تحتفظ بنيته بعناصر مهمة من التراث المعماري لمدينة الخليل.

يرتبط الحرم الإبراهيمي ارتباطًا عميقًا بالهوية التاريخية والثقافية للمدينة، ويمثل جزءًا مهمًا من التراث الديني الفلسطيني، ويعكس الأهمية التاريخية العريقة لمدينة الخليل.`,
  },

  'old-jaffa-port': {
    nameEn: 'Old Jaffa Port',
    cityEn: 'Jaffa',
    categoryEn: 'Historical Landmark',
    shortDescriptionEn:
      'A historic Mediterranean port associated with trade, fishing, and the maritime life of Jaffa.',
    descriptionEn: `The Old Jaffa Port is one of the historic landmarks along the Mediterranean coast of Palestine. For centuries, the port played an important role in the commercial and maritime life of Jaffa, serving as a place for trade, fishing, and communication with other coastal communities.

The port is surrounded by historic buildings and narrow streets that reflect the architectural character of old Jaffa. Its coastal setting, traditional fishing boats, and historic atmosphere preserve memories of the city's relationship with the sea.

Today, the Old Jaffa Port remains an important cultural and historical destination. It reflects the maritime heritage of the city and provides visitors with an opportunity to explore the history and character of Palestine's Mediterranean coast.`,
    fullDescription: `يُعد ميناء يافا القديم أحد المعالم التاريخية على ساحل فلسطين المطل على البحر الأبيض المتوسط. وقد أدى الميناء على مدى قرون دورًا مهمًا في الحياة التجارية والبحرية لمدينة يافا، إذ كان مكانًا للتجارة وصيد الأسماك والتواصل مع المجتمعات الساحلية الأخرى.

تحيط بالميناء مبانٍ تاريخية وأزقة ضيقة تعكس الطابع المعماري ليافا القديمة. ويحافظ موقعه الساحلي وقوارب الصيد التقليدية وأجواؤه التاريخية على ذكريات ارتباط المدينة بالبحر.

ولا يزال ميناء يافا القديم وجهة ثقافية وتاريخية مهمة، إذ يعكس التراث البحري للمدينة ويتيح للزوار فرصة استكشاف تاريخ الساحل الفلسطيني على البحر الأبيض المتوسط وطابعه المميز.`,
  },

  'hishams-palace': {
    nameEn: "Hisham's Palace",
    cityEn: 'Jericho',
    categoryEn: 'Archaeological Site',
    shortDescriptionEn:
      'An Umayyad archaeological site near Jericho, famous for its architectural remains, decorative details, and historic mosaics.',
    descriptionEn: `Hisham's Palace is an important Umayyad archaeological site located near the city of Jericho. It is one of the notable examples of early Islamic architecture in Palestine and reflects the artistic and architectural development of the Umayyad period.

The archaeological complex includes the remains of buildings, courtyards, decorative architectural elements, and remarkable mosaic floors. Among its most famous features is the mosaic decoration that demonstrates the artistic skills and craftsmanship of the period.

Hisham's Palace provides valuable insight into the history of the region and the development of Islamic art and architecture. It remains an important archaeological and cultural landmark that highlights Jericho's rich historical heritage.`,
    fullDescription: `يُعد قصر هشام موقعًا أثريًا أمويًا مهمًا يقع بالقرب من مدينة أريحا. وهو أحد الأمثلة البارزة على العمارة الإسلامية المبكرة في فلسطين، ويعكس التطور الفني والمعماري خلال العصر الأموي.

يضم المجمع الأثري بقايا مبانٍ وساحات وعناصر معمارية زخرفية وأرضيات فسيفسائية مميزة. ومن أشهر معالمه الزخارف الفسيفسائية التي تُظهر المهارات الفنية والحرفية التي تميز بها ذلك العصر.

يوفر قصر هشام معلومات قيّمة عن تاريخ المنطقة وتطور الفن والعمارة الإسلامية، ولا يزال معلمًا أثريًا وثقافيًا مهمًا يبرز التراث التاريخي الغني لمدينة أريحا.`,
  },

  'tell-dothan': {
    nameEn: 'Tell Dothan',
    cityEn: 'Jenin',
    categoryEn: 'Archaeological Site',
    shortDescriptionEn:
      'An ancient archaeological site near Jenin, featuring remains of settlements from different historical periods and reflecting the region’s long history.',
    descriptionEn: `Tell Dothan is an important archaeological site in northern Palestine, located near Jenin in the fertile Dothan Valley. Its strategic position along historic routes connecting the coastal plain with the interior highlands contributed to its importance as a settlement and regional center throughout history.

Archaeological excavations at the site revealed evidence of human occupation extending across several historical periods, including the Neolithic, Bronze Age, Iron Age, and later periods. The remains reflect the development of settlement in the region over many centuries.

Among the discoveries at Tell Dothan are architectural remains, fortifications, buildings, pottery, tombs, and other archaeological objects that provide valuable insight into the daily life, social organization, and material culture of ancient communities.

Tell Dothan represents an important part of Palestine’s archaeological heritage. Its historical remains help researchers understand the development of ancient settlements and the cultural significance of the Dothan Valley.`,
    fullDescription: `يُعد تل دوثان موقعًا أثريًا مهمًا في شمال فلسطين، ويقع بالقرب من مدينة جنين في سهل دوثان الخصيب. وقد أسهم موقعه الاستراتيجي على الطرق التاريخية التي تربط السهل الساحلي بالمرتفعات الداخلية في تعزيز أهميته بوصفه مستوطنة ومركزًا إقليميًا عبر التاريخ.

كشفت التنقيبات الأثرية في الموقع عن أدلة على الاستيطان البشري خلال فترات تاريخية متعددة، شملت العصر الحجري الحديث والعصر البرونزي والعصر الحديدي وفترات لاحقة. وتعكس هذه البقايا تطور الاستيطان في المنطقة على مدى قرون طويلة.

ومن بين المكتشفات في تل دوثان بقايا معمارية وتحصينات ومبانٍ وفخاريات ومقابر وقطع أثرية أخرى، توفر معلومات قيّمة عن الحياة اليومية والتنظيم الاجتماعي والثقافة المادية للمجتمعات القديمة.

يمثل تل دوثان جزءًا مهمًا من التراث الأثري الفلسطيني. وتساعد بقاياه التاريخية الباحثين على فهم تطور المستوطنات القديمة والأهمية الثقافية لسهل دوثان.`,
  },
}

// البيانات الأصلية للمعالم.
const originalLandmarks = [
  {
    id: 1,
    name: 'المسجد الأقصى',
    slug: 'al-aqsa-mosque',
    city: 'القدس',
    category: 'معلم ديني وتاريخي',
    description:
      'من أبرز المعالم التاريخية والدينية في القدس، ويضم مجموعة من المباني والمصليات والساحات التاريخية.',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Al-Aqsa_Mosque,_Jerusalem.JPG?width=1000',
    imageCredit: 'Matt0962',
    imageLicense: 'CC BY-SA 3.0',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Al-Aqsa_Mosque,_Jerusalem.JPG',
    featured: true,
  },
  {
    id: 2,
    name: 'كنيسة القيامة',
    slug: 'church-of-holy-sepulchre',
    city: 'القدس',
    category: 'معلم ديني وتاريخي',
    description:
      'كنيسة تاريخية تقع في البلدة القديمة بالقدس، وتُعد من أهم المواقع المقدسة لدى المسيحيين.',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Church_of_the_Holy_Sepulchre_Jerusalem.jpg?width=1000',
    imageCredit: 'Marwan hamad',
    imageLicense: 'CC BY-SA 4.0',
    imageSource:
      'https://commons.wikimedia.org/wiki/File:Church_of_the_Holy_Sepulchre_Jerusalem.jpg',
    featured: true,
  },
  {
    id: 3,
    name: 'كنيسة المهد',
    slug: 'church-of-nativity',
    city: 'بيت لحم',
    category: 'معلم ديني وتاريخي',
    description: 'كنيسة تاريخية في بيت لحم، وترتبط بالتقاليد المسيحية حول ميلاد السيد المسيح.',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Church_of_the_Nativity,_Bethlehem.jpg?width=1000',
    imageCredit: 'Nevborg',
    imageLicense: 'CC BY-SA 4.0',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Church_of_the_Nativity,_Bethlehem.jpg',
    featured: true,
  },
  {
    id: 4,
    name: 'الحرم الإبراهيمي',
    slug: 'ibrahimi-mosque',
    city: 'الخليل',
    category: 'معلم ديني وتاريخي',
    description: 'معلم تاريخي وديني بارز في مدينة الخليل، يتميز بعمارة تاريخية ومكانة دينية مهمة.',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Ibrahimi_Mosque-Hebron.jpg?width=1000',
    imageCredit: 'Urjuwan Najjar',
    imageLicense: 'CC BY-SA 4.0',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Ibrahimi_Mosque-Hebron.jpg',
    featured: true,
  },
  {
    id: 5,
    name: 'ميناء يافا القديم',
    slug: 'old-jaffa-port',
    city: 'يافا',
    category: 'معلم تاريخي',
    description:
      'ميناء تاريخي على ساحل البحر المتوسط، ارتبط بالتجارة والصيد والحياة البحرية في مدينة يافا.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/OLD_JAFFA_PORT.jpg?width=1000',
    imageCredit: 'Noam.armonn',
    imageLicense: 'CC BY-SA 3.0',
    imageSource: 'https://commons.wikimedia.org/wiki/File:OLD_JAFFA_PORT.jpg',
    featured: true,
  },
  {
    id: 6,
    name: 'قصر هشام',
    slug: 'hishams-palace',
    city: 'أريحا',
    category: 'موقع أثري',
    description: 'موقع أثري أموي قرب أريحا، يشتهر ببقاياه المعمارية والزخارف والفسيفساء التاريخية.',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Hisham%27s_Palace,_Jericho.jpg?width=1000',
    imageCredit: 'Nevborg',
    imageLicense: 'CC BY-SA 4.0',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Hisham%27s_Palace,_Jericho.jpg',
    featured: true,
  },
  {
    id: 7,
    name: 'تل دوثان',
    slug: 'tell-dothan',
    city: 'جنين',
    category: 'موقع أثري',
    description:
      'موقع أثري مهم بالقرب من جنين، يكشف عن بقايا استيطان بشري من فترات تاريخية متعددة.',
    image: '',
    featured: false,
  },
]

const STORAGE_KEY = 'discoverPalestineLandmarks'

// دمج بيانات المعلم مع الترجمات.
// description للنبذة العربية القصيرة.
// fullDescription للوصف العربي الطويل.
// descriptionEn للوصف الإنجليزي الطويل.
function enrichLandmark(landmark) {
  const translation = landmarkTranslations[landmark.slug] || {}

  return {
    ...landmark,

    nameEn: landmark.nameEn || translation.nameEn || '',
    cityEn: landmark.cityEn || translation.cityEn || '',
    categoryEn: landmark.categoryEn || translation.categoryEn || '',

    // النبذة الإنجليزية القصيرة.
    shortDescriptionEn: landmark.shortDescriptionEn || translation.shortDescriptionEn || '',

    // الوصف العربي الطويل.
    fullDescription: landmark.fullDescription || translation.fullDescription || '',

    // الوصف الإنجليزي الطويل.
    descriptionEn: landmark.descriptionEn || translation.descriptionEn || '',
  }
}

// تحميل البيانات المحلية ودمجها مع البيانات المحفوظة.
function loadLandmarks() {
  try {
    const savedLandmarks = localStorage.getItem(STORAGE_KEY)

    if (savedLandmarks !== null) {
      const parsedLandmarks = JSON.parse(savedLandmarks)

      if (Array.isArray(parsedLandmarks)) {
        const enrichedSavedLandmarks = parsedLandmarks.map(enrichLandmark)

        const savedSlugs = new Set(enrichedSavedLandmarks.map((landmark) => landmark.slug))

        const newLandmarks = originalLandmarks
          .filter((landmark) => !savedSlugs.has(landmark.slug))
          .map(enrichLandmark)

        return [...enrichedSavedLandmarks, ...newLandmarks]
      }
    }
  } catch (error) {
    console.error('تعذر تحميل المعالم المحفوظة:', error)
  }

  return originalLandmarks.map(enrichLandmark)
}

// القائمة التفاعلية للمعالم.
export const landmarks = reactive(loadLandmarks())

// حفظ التغييرات تلقائيًا في localStorage.
watch(
  landmarks,
  (newLandmarks) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newLandmarks))
    } catch (error) {
      console.error('تعذر حفظ المعالم:', error)
    }
  },
  { deep: true },
)

// إضافة معلم جديد.
export function addLandmark(landmarkData) {
  const newLandmark = enrichLandmark({
    id: Date.now(),
    ...landmarkData,
  })

  landmarks.push(newLandmark)

  return newLandmark
}

// تعديل معلم موجود.
export function updateLandmark(id, updatedData) {
  const index = landmarks.findIndex((landmark) => landmark.id === id)

  if (index === -1) {
    return false
  }

  Object.assign(landmarks[index], updatedData)

  const enrichedLandmark = enrichLandmark(landmarks[index])

  Object.assign(landmarks[index], enrichedLandmark)

  return true
}

// حذف معلم.
export function deleteLandmark(id) {
  const index = landmarks.findIndex((landmark) => landmark.id === id)

  if (index === -1) {
    return false
  }

  landmarks.splice(index, 1)

  return true
}
