import { reactive, watch } from 'vue'

const originalCities = [
  {
    id: 1,
    name: 'القدس',
    nameEn: 'Jerusalem',
    slug: 'jerusalem',
    region: 'الضفة الغربية',
    regionEn: 'West Bank',
    location: 'وسط فلسطين التاريخية',
    locationEn: 'Central Palestine',
    shortDescription:
      'مدينة فلسطينية تاريخية عريقة، تتميز بمكانتها الدينية والثقافية ومعالمها وأسواقها القديمة.',
    shortDescriptionEn:
      'An ancient Palestinian city known for its religious and cultural significance, historic landmarks, and traditional markets.',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Jerusalem',
    description:
      'القدس مدينة فلسطينية تاريخية عريقة، تتميز بمكانتها الدينية والثقافية والحضارية. تضم المسجد الأقصى وكنيسة القيامة، وتشتهر بأسوارها وأبوابها وأسواقها القديمة وأزقتها الحجرية. وتعكس مبانيها ومعالمها المتنوعة تاريخًا طويلًا من الحضارات والثقافات التي مرت بها.',
    descriptionEn:
      'Jerusalem is an ancient Palestinian city distinguished by its religious, cultural, and historical significance. It is home to Al-Aqsa Mosque and the Church of the Holy Sepulchre, and is known for its historic walls, gates, traditional markets, and stone-paved alleys. Its diverse buildings and landmarks reflect a long history of civilizations and cultures that have shaped the city.',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Jerusalem_Old_city_panorama.jpg?width=1000',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Jerusalem_Old_city_panorama.jpg',
    featured: true,
  },
  {
    id: 2,
    name: 'نابلس',
    nameEn: 'Nablus',
    slug: 'nablus',
    region: 'الضفة الغربية',
    regionEn: 'West Bank',
    location: 'شمال الضفة الغربية، بين جبلي عيبال وجرزيم',
    locationEn: 'Northern West Bank, between Mount Ebal and Mount Gerizim',
    shortDescription:
      'مدينة فلسطينية عريقة تشتهر ببلدتها القديمة وأسواقها التاريخية والصابون النابلسي والكنافة.',
    shortDescriptionEn:
      'An ancient Palestinian city known for its Old City, historic markets, Nabulsi soap, and famous kunafa.',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Nablus+Palestine',
    description:
      'نابلس مدينة فلسطينية عريقة تقع بين جبلي عيبال وجرزيم، وتتميز ببلدتها القديمة وأسواقها التاريخية وأحيائها التراثية. تشتهر بصناعة الصابون النابلسي والكنافة النابلسية، إلى جانب الحمامات والأسواق التقليدية. وتحافظ المدينة على طابعها المعماري والتراثي الذي يعكس تاريخها الثقافي والاجتماعي.',
    descriptionEn:
      'Nablus is an ancient Palestinian city located between Mount Ebal and Mount Gerizim. It is distinguished by its Old City, historic markets, and traditional neighborhoods. The city is famous for Nabulsi soap and Nabulsi kunafa, as well as its traditional bathhouses and markets. Nablus preserves its architectural and cultural character, reflecting its rich social and cultural history.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Old_City_(Nablus).jpg?width=1000',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Old_City_(Nablus).jpg',
    featured: true,
  },
  {
    id: 3,
    name: 'الخليل',
    nameEn: 'Hebron',
    slug: 'hebron',
    region: 'الضفة الغربية',
    regionEn: 'West Bank',
    location: 'جنوب الضفة الغربية',
    locationEn: 'Southern West Bank',
    shortDescription:
      'مدينة فلسطينية تاريخية تشتهر بالحرم الإبراهيمي وبلدتها القديمة وحرفها اليدوية.',
    shortDescriptionEn:
      'A historic Palestinian city known for the Ibrahimi Mosque, its Old City, and traditional handicrafts.',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Hebron+Palestine',
    description:
      'الخليل مدينة فلسطينية تاريخية تقع جنوب الضفة الغربية، وتشتهر بالحرم الإبراهيمي الشريف وبلدتها القديمة وأسواقها التقليدية. وتُعرف بحرفها اليدوية، خاصة صناعة الزجاج والخزف والفخار، كما تشتهر بالعنب ومنتجاته. وتمثل المدينة جزءًا مهمًا من التراث المعماري والحرفي الفلسطيني.',
    descriptionEn:
      'Hebron is a historic Palestinian city in the southern West Bank, known for the Ibrahimi Mosque, its Old City, and traditional markets. It is renowned for its handicrafts, particularly glassmaking, ceramics, and pottery, and is also famous for its grapes and grape products. The city represents an important part of Palestinian architectural and craft heritage.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Old_city_of_Hebron.jpg?width=1000',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Old_city_of_Hebron.jpg',
    featured: true,
  },
  {
    id: 4,
    name: 'يافا',
    nameEn: 'Jaffa',
    slug: 'jaffa',
    region: 'الساحل الفلسطيني',
    regionEn: 'Palestinian Coast',
    location: 'الساحل الفلسطيني على البحر الأبيض المتوسط',
    locationEn: 'Palestinian Mediterranean coast',
    shortDescription:
      'مدينة ساحلية فلسطينية تاريخية تتميز بمينائها القديم وبيوتها الحجرية وتراثها البحري.',
    shortDescriptionEn:
      'A historic Palestinian coastal city known for its old port, stone houses, and maritime heritage.',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Jaffa+Palestine',
    description:
      'يافا مدينة ساحلية فلسطينية تاريخية تقع على شاطئ البحر الأبيض المتوسط، وتُعرف بمينائها القديم وبيوتها الحجرية وأزقتها وأسواقها التراثية. ارتبط اسمها تاريخيًا بزراعة البرتقال وتجارته، وتتميز بموقعها البحري ومعالمها المعمارية التي تعكس تاريخها التجاري والثقافي.',
    descriptionEn:
      'Jaffa is a historic Palestinian coastal city located on the Mediterranean Sea. It is known for its old port, stone houses, traditional alleys, and heritage markets. The city has historically been associated with orange cultivation and trade. Its coastal location and architectural landmarks reflect its rich commercial and cultural history.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Jaffa-Palestine.jpg?width=1000',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Jaffa-Palestine.jpg',
    featured: true,
  },
  {
    id: 5,
    name: 'غزة',
    nameEn: 'Gaza',
    slug: 'gaza',
    region: 'قطاع غزة',
    regionEn: 'Gaza Strip',
    location: 'جنوب الساحل الفلسطيني على البحر الأبيض المتوسط',
    locationEn: 'Southern Palestinian Mediterranean coast',
    shortDescription: 'مدينة فلسطينية ساحلية ذات تاريخ تجاري وبحري عريق وتراث ثقافي وحرف تقليدية.',
    shortDescriptionEn:
      'A historic Palestinian coastal city with a rich maritime and trading history, cultural heritage, and traditional crafts.',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Gaza+City+Palestine',
    description:
      'غزة مدينة فلسطينية ساحلية ذات تاريخ عريق، عُرفت بموقعها المهم على طرق التجارة القديمة وبنشاطها البحري والتجاري. تتميز بأسواقها الشعبية ومعالمها التاريخية وتراثها الثقافي، كما تشتهر بأكلاتها الشعبية وحرفها التقليدية. وتحمل المدينة هوية ثقافية واجتماعية غنية تعكس تاريخ أهلها وصمود تراثهم.',
    descriptionEn:
      'Gaza is a Palestinian coastal city with an ancient history. It was known for its important position along historic trade routes and for its maritime and commercial activity. The city is distinguished by its traditional markets, historic landmarks, and cultural heritage. It is also known for its traditional foods and crafts. Gaza has a rich cultural and social identity that reflects the history of its people and the continuity of their heritage.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Gaza_City.JPG?width=1000',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Gaza_City.JPG',
    featured: true,
  },
  {
    id: 6,
    name: 'بيت لحم',
    nameEn: 'Bethlehem',
    slug: 'bethlehem',
    region: 'الضفة الغربية',
    regionEn: 'West Bank',
    location: 'جنوب القدس، في الضفة الغربية',
    locationEn: 'South of Jerusalem, in the West Bank',
    shortDescription:
      'مدينة فلسطينية تاريخية تشتهر بكنيسة المهد وصناعاتها اليدوية وتراثها الثقافي.',
    shortDescriptionEn:
      'A historic Palestinian city known for the Church of the Nativity, traditional handicrafts, and cultural heritage.',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Bethlehem+Palestine',
    description:
      'بيت لحم مدينة فلسطينية تاريخية تقع جنوب القدس، وتتمتع بمكانة دينية وثقافية بارزة. تشتهر بكنيسة المهد وساحة المهد، كما تتميز بصناعاتها اليدوية التقليدية، ومنها صناعة الصدف والزخارف الخشبية والتطريز. وتعكس شوارعها ومعالمها التراثية تنوع تاريخها وهويتها الثقافية.',
    descriptionEn:
      'Bethlehem is a historic Palestinian city located south of Jerusalem, with significant religious and cultural importance. It is famous for the Church of the Nativity and Manger Square. The city is also distinguished by its traditional handicrafts, including mother-of-pearl work, wooden decorations, and embroidery. Its streets and heritage landmarks reflect the diversity of its history and cultural identity.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bethlehem_city_view.JPG?width=1000',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Bethlehem_city_view.JPG',
    featured: true,
  },
  {
    id: 7,
    name: 'أريحا',
    nameEn: 'Jericho',
    slug: 'jericho',
    region: 'الضفة الغربية',
    regionEn: 'West Bank',
    location: 'شرق الضفة الغربية، بالقرب من البحر الميت',
    locationEn: 'Eastern West Bank, near the Dead Sea',
    shortDescription:
      'مدينة فلسطينية من أقدم المدن المأهولة في العالم، تشتهر بآثارها وبساتين النخيل والتمور.',
    shortDescriptionEn:
      'One of the world’s oldest inhabited cities, known for its archaeological sites, palm groves, and dates.',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Jericho+Palestine',
    description:
      'أريحا مدينة فلسطينية تاريخية تقع في غور الأردن بالقرب من البحر الميت، وتُعد من أقدم المدن المأهولة في العالم. تشتهر بموقع تل السلطان الأثري وقصر هشام وجبل قرنطل، كما تتميز بمناخها الدافئ وبساتين النخيل والتمور. وتحمل المدينة إرثًا حضاريًا وأثريًا يعكس عمق التاريخ الفلسطيني.',
    descriptionEn:
      'Jericho is a historic Palestinian city located in the Jordan Valley near the Dead Sea, and is considered one of the oldest continuously inhabited cities in the world. It is known for the archaeological site of Tell es-Sultan, Hisham’s Palace, and the Mount of Temptation. The city is also distinguished by its warm climate, palm groves, and dates. Its archaeological and cultural heritage reflects the depth of Palestinian history.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Jericho%20Panorama.jpg?width=1000',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Jericho_Panorama.jpg',
    featured: true,
  },
  {
    id: 8,
    name: 'عكا',
    nameEn: 'Acre',
    slug: 'acre',
    region: 'الساحل الفلسطيني',
    regionEn: 'Palestinian Coast',
    location: 'الساحل الشمالي لفلسطين على البحر الأبيض المتوسط',
    locationEn: 'Northern Palestinian Mediterranean coast',
    shortDescription:
      'مدينة ساحلية فلسطينية تاريخية تشتهر بأسوارها البحرية ومينائها وأسواقها ومعالمها القديمة.',
    shortDescriptionEn:
      'A historic Palestinian coastal city known for its sea walls, old port, traditional markets, and landmarks.',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Acre+Akka+Palestine',
    description:
      'عكا مدينة ساحلية فلسطينية تاريخية تقع على شاطئ البحر الأبيض المتوسط، وتتميز بأسوارها البحرية ومينائها القديم وأزقتها وأسواقها التراثية. تضم معالم تاريخية بارزة مثل جامع الجزار والقلعة والأنفاق القديمة، وتعكس مبانيها الحجرية وتفاصيلها المعمارية تاريخًا غنيًا بالحضارات والثقافات.',
    descriptionEn:
      'Acre is a historic Palestinian coastal city on the Mediterranean Sea. It is distinguished by its sea walls, old port, traditional alleys, and heritage markets. The city contains important historic landmarks, including Al-Jazzar Mosque, the citadel, and the old tunnels. Its stone buildings and architectural details reflect a rich history shaped by different civilizations and cultures.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Accoharbour.jpg?width=1000',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Accoharbour.jpg',
    featured: true,
  },
]

const STORAGE_KEY = 'discoverPalestineCities'

function loadCities() {
  try {
    const savedCities = localStorage.getItem(STORAGE_KEY)

    if (savedCities !== null) {
      const parsedCities = JSON.parse(savedCities)

      if (Array.isArray(parsedCities)) {
        const mergedCities = originalCities.map((originalCity) => {
          const savedCity = parsedCities.find((city) => city.id === originalCity.id)

          if (!savedCity) {
            return { ...originalCity }
          }

          return {
            ...originalCity,
            ...savedCity,

            // الاحتفاظ بالنصوص والترجمات الأصلية كمصدر موحد.
            name: originalCity.name,
            nameEn: originalCity.nameEn,
            region: originalCity.region,
            regionEn: originalCity.regionEn,
            shortDescription: originalCity.shortDescription,
            shortDescriptionEn: originalCity.shortDescriptionEn,
            description: originalCity.description,
            descriptionEn: originalCity.descriptionEn,

            location: savedCity.location || originalCity.location,
            locationEn: savedCity.locationEn || originalCity.locationEn,
            mapUrl: savedCity.mapUrl || originalCity.mapUrl,
            image: savedCity.image || originalCity.image,
            imageSource: savedCity.imageSource || originalCity.imageSource,
          }
        })

        const customCities = parsedCities.filter(
          (savedCity) => !originalCities.some((originalCity) => originalCity.id === savedCity.id),
        )

        return [...mergedCities, ...customCities]
      }
    }
  } catch (error) {
    console.error('تعذر تحميل المدن المحفوظة:', error)
  }

  return originalCities.map((city) => ({ ...city }))
}

export const cities = reactive(loadCities())

watch(
  cities,
  (newCities) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newCities))
    } catch (error) {
      console.error('تعذر حفظ المدن:', error)
    }
  },
  { deep: true },
)

export function addCity(cityData) {
  const newCity = {
    id: Date.now(),
    ...cityData,
  }

  cities.push(newCity)
  return newCity
}

export function updateCity(id, updatedData) {
  const index = cities.findIndex((city) => city.id === id)

  if (index === -1) return false

  Object.assign(cities[index], updatedData)
  return true
}

export function deleteCity(id) {
  const index = cities.findIndex((city) => city.id === id)

  if (index === -1) return false

  cities.splice(index, 1)
  return true
}
