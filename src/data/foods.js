import { reactive, watch } from 'vue'

// الترجمات الإنجليزية للأكلات الشعبية الفلسطينية.
export const foodTranslations = {
  'palestinian-musakhan': {
    nameEn: 'Palestinian Musakhan',
    categoryEn: 'Main Course',
    regionEn: 'Northern Palestine',
    shortDescriptionEn:
      'A traditional Palestinian dish made with chicken, onions, sumac, and olive oil, served over taboon bread.',
    descriptionEn: `Palestinian Musakhan is one of the most famous traditional dishes in Palestine. It is particularly associated with rural cuisine and the olive harvest season. It is made with chicken cooked with generous amounts of onions, olive oil, and sumac, then served over taboon bread, which absorbs the flavors of the ingredients.

It is usually garnished with toasted pine nuts or almonds. Musakhan is known for its rich flavor, which combines the tanginess of sumac with the taste of olive oil.

The dish is commonly served at family gatherings and special occasions, making it a symbol of Palestinian hospitality and traditional food heritage.`,
  },

  maqluba: {
    nameEn: 'Maqluba',
    categoryEn: 'Main Course',
    regionEn: 'Palestine',
    shortDescriptionEn:
      'A popular Palestinian dish made with rice, vegetables, and meat or chicken, traditionally turned upside down before serving.',
    descriptionEn: `Maqluba is one of the beloved Palestinian dishes prepared for special occasions, feasts, and family gatherings. It consists of layers of rice and fried or cooked vegetables, such as eggplant, cauliflower, and potatoes, along with meat or chicken and spices.

The ingredients are cooked together until tender and their flavors blend. Once ready, the pot is turned upside down onto a wide serving plate, revealing the layers of the dish.

The ingredients may vary from one family or region to another, but Maqluba remains an important dish in Palestinian food culture and culinary traditions.`,
  },

  'nabulsi-kunafa': {
    nameEn: 'Nabulsi Kunafa',
    categoryEn: 'Dessert',
    regionEn: 'Nablus',
    shortDescriptionEn:
      'A famous Nabulsi dessert made with kunafa pastry, cheese, and sweet syrup, traditionally served warm.',
    descriptionEn: `Nabulsi Kunafa is one of the most famous Palestinian desserts and is closely associated with the city of Nablus. It has become part of the city's culinary and cultural identity.

It is prepared using fine kunafa pastry and special cheese. The ingredients are cooked with clarified butter until they develop a beautiful golden color, and sweet syrup is then added.

Nabulsi Kunafa has a texture that combines a crispy outer layer with soft cheese inside. It is usually served warm and garnished with pistachios.

It is commonly enjoyed during special occasions, holidays, and family visits.`,
  },

  'palestinian-maftoul': {
    nameEn: 'Palestinian Maftoul',
    categoryEn: 'Main Course',
    regionEn: 'Palestine',
    shortDescriptionEn:
      'A traditional Palestinian dish made from wheat and bulgur grains, served with chickpea and chicken broth.',
    descriptionEn: `Palestinian Maftoul is a traditional dish that requires care and attention during preparation. It is well known in many Palestinian regions.

Its grains are prepared by hand using bulgur and flour, then steamed until they become tender and fluffy.

Maftoul is usually served with a rich broth containing chickpeas, onions, and chicken, along with spices that give it its distinctive flavor.

The dish is associated with special occasions and family gatherings. It reflects traditional home cooking and the passing down of preparation methods from one generation to another.`,
  },

  'hebron-qudreh': {
    nameEn: 'Hebron Qudreh',
    categoryEn: 'Main Course',
    regionEn: 'Hebron',
    shortDescriptionEn:
      'A traditional dish famous in Hebron, made with rice, meat, chickpeas, garlic, and spices.',
    descriptionEn: `Hebron Qudreh is one of the traditional dishes known in the city of Hebron. It is distinguished by its preparation method and rich flavor.

It is mainly made with rice, meat, chickpeas, garlic, and spices. The ingredients are cooked together in a special pot until they absorb the flavors.

Qudreh is known for its tender meat and seasoned rice. It is usually served at feasts and family occasions.

This dish has become one of the most recognizable food symbols of Hebron and reflects the city's traditions of hospitality.`,
  },

  'zaatar-and-olive-oil': {
    nameEn: 'Zaatar and Olive Oil',
    categoryEn: 'Traditional Food',
    regionEn: 'Palestine',
    shortDescriptionEn:
      'A traditional Palestinian combination of local zaatar, olive oil, and fresh bread.',
    descriptionEn: `Zaatar and olive oil have a special place on the Palestinian table. Both ingredients are closely connected to the land, agriculture, and everyday life.

Zaatar is usually prepared from dried herbs, sesame seeds, sumac, and salt. It is served with olive oil and fresh bread.

This simple combination is commonly eaten for breakfast and dinner. It is also associated with the olive harvest season and the gathering of wild herbs.

Its importance goes beyond its taste, as it reflects the Palestinian connection to the land and the preservation of traditional food heritage.`,
  },

  'nabulsi-kibbeh': {
    nameEn: 'Nabulsi Kibbeh',
    categoryEn: 'Traditional Main Course',
    regionEn: 'Nablus',
    shortDescriptionEn:
      'A traditional kibbeh dish made with bulgur and meat, stuffed with minced meat, onions, and nuts, and served as a flavorful Palestinian specialty.',
    descriptionEn: `Nabulsi Kibbeh is a traditional Palestinian dish associated with the culinary heritage of Nablus. It is prepared using bulgur and meat, shaped and filled with a savory mixture of seasoned minced meat and onions.

The filling may also include nuts, adding texture and richness to the dish. The kibbeh is carefully shaped and cooked to develop its characteristic texture and flavor.

Nabulsi Kibbeh reflects the diversity of Palestinian home cooking and the traditions of preparing dishes for family gatherings and special occasions.`,
  },

  rummaniyeh: {
    nameEn: 'Rummaniyeh',
    categoryEn: 'Traditional Palestinian Dish',
    regionEn: 'Nablus',
    shortDescriptionEn:
      'A traditional Nabulsi dish made mainly with eggplant, lentils, and pomegranate molasses, along with garlic, cumin, and spices.',
    descriptionEn: `Nabulsi Rummaniyeh is one of the distinctive traditional dishes of the city of Nablus. It is mainly prepared with eggplant, lentils, and pomegranate molasses, along with garlic, cumin, and spices.

It is known for its flavor, which combines the sourness of pomegranate with the taste of eggplant and lentils. It is usually served with bread and is considered part of the traditional cuisine for which Nablus is well known.`,
  },
}

// البيانات الأصلية للأكلات الشعبية باللغة العربية.
const originalFoods = [
  {
    id: 1,
    name: 'المسخن الفلسطيني',
    slug: 'palestinian-musakhan',
    category: 'طبق رئيسي',
    region: 'شمال فلسطين',
    shortDescription: 'طبق فلسطيني أصيل يجمع الدجاج والبصل والسماق وزيت الزيتون فوق خبز الطابون.',
    description: `يُعد المسخن الفلسطيني من أشهر الأطباق التقليدية في فلسطين، ويرتبط بشكل خاص بالمطبخ الريفي وموسم قطاف الزيتون. يُحضّر من الدجاج المطهو مع كميات وفيرة من البصل وزيت الزيتون والسماق، ثم يُقدّم فوق خبز الطابون الذي يمتص نكهات المكونات.

يُزيّن عادةً بالصنوبر أو اللوز المحمّص. ويُعرف المسخن بنكهته الغنية التي تجمع بين حموضة السماق ومذاق زيت الزيتون.

يُقدّم هذا الطبق عادةً في التجمعات العائلية والمناسبات الخاصة، مما يجعله رمزًا للضيافة الفلسطينية وتراث الطعام التقليدي.`,
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mussakhan.jpg?width=1000',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Mussakhan.jpg',
    featured: true,
  },
  {
    id: 2,
    name: 'المقلوبة',
    slug: 'maqluba',
    category: 'طبق رئيسي',
    region: 'فلسطين',
    shortDescription: 'أكلة فلسطينية شهيرة من الأرز والخضروات واللحم أو الدجاج، تُقلب عند التقديم.',
    description: `تُعد المقلوبة من الأكلات الفلسطينية المحبوبة التي تُحضّر في المناسبات والولائم والتجمعات العائلية. وتتكوّن من طبقات من الأرز والخضروات المقلية أو المطهوة، مثل الباذنجان والزهرة والبطاطا، إلى جانب اللحم أو الدجاج والتوابل.

تُطهى المكونات معًا حتى تنضج وتتداخل نكهاتها. وعند اكتمال الطهي، يُقلب الوعاء رأسًا على عقب في طبق تقديم واسع، لتظهر طبقات المكونات.

قد تختلف المكونات من عائلة إلى أخرى أو من منطقة إلى أخرى، لكن المقلوبة تظل طبقًا مهمًا في ثقافة الطعام الفلسطيني وتقاليده.`,
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/طبخة_المقلوبة_Maqluba.jpg?width=1000',
    imageSource: 'https://commons.wikimedia.org/wiki/File:طبخة_المقلوبة_Maqluba.jpg',
    featured: true,
  },
  {
    id: 3,
    name: 'الكنافة النابلسية',
    slug: 'nabulsi-kunafa',
    category: 'حلويات',
    region: 'نابلس',
    shortDescription: 'حلوى نابلسية مشهورة تتكوّن من عجينة الكنافة والجبن والقطر، وتُقدّم ساخنة.',
    description: `تُعد الكنافة النابلسية من أشهر الحلويات الفلسطينية، وترتبط ارتباطًا وثيقًا بمدينة نابلس. وقد أصبحت جزءًا من الهوية الغذائية والثقافية للمدينة.

تُحضّر باستخدام عجينة الكنافة الناعمة والجبن الخاص. وتُطهى المكونات بالسمن حتى تكتسب لونًا ذهبيًا جميلًا، ثم يُضاف إليها القطر المحلّى.

تتميز الكنافة النابلسية بقوام يجمع بين الطبقة الخارجية المقرمشة والجبن الطري في الداخل. وتُقدّم عادةً ساخنة وتُزيّن بالفستق الحلبي.

يُستمتع بتناولها غالبًا في المناسبات الخاصة والأعياد والزيارات العائلية.`,
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Palestinian_Kunafa.jpg?width=1000',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Palestinian_Kunafa.jpg',
    featured: true,
  },
  {
    id: 4,
    name: 'المفتول الفلسطيني',
    slug: 'palestinian-maftoul',
    category: 'طبق رئيسي',
    region: 'فلسطين',
    shortDescription: 'طبق تراثي من حبيبات القمح والبرغل، يُقدّم مع مرق الحمص والدجاج.',
    description: `المفتول الفلسطيني طبق تقليدي يحتاج إلى العناية والاهتمام أثناء تحضيره، وهو معروف في العديد من المناطق الفلسطينية.

تُحضّر حبيباته يدويًا باستخدام البرغل والطحين، ثم تُطهى على البخار حتى تصبح طرية وهشة.

يُقدّم المفتول عادةً مع مرق غني يحتوي على الحمص والبصل والدجاج، إلى جانب التوابل التي تمنحه نكهته المميزة.

يرتبط هذا الطبق بالمناسبات الخاصة والتجمعات العائلية. ويعكس تقاليد الطهي المنزلي وانتقال طرق التحضير من جيل إلى آخر.`,
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Palestinian_couscous.jpg?width=1000',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Palestinian_couscous.jpg',
    featured: true,
  },
  {
    id: 5,
    name: 'القدرة الخليلية',
    slug: 'hebron-qudreh',
    category: 'طبق رئيسي',
    region: 'الخليل',
    shortDescription: 'طبق تشتهر به مدينة الخليل، يجمع الأرز واللحم والحمص والتوابل.',
    description: `تُعد القدرة الخليلية من الأطباق التقليدية المعروفة في مدينة الخليل. وتتميز بطريقة تحضيرها ومذاقها الغني.

تُحضّر أساسًا من الأرز واللحم والحمص والثوم والتوابل. وتُطهى المكونات معًا في وعاء خاص حتى تمتص النكهات.

تشتهر القدرة بلحمها الطري وأرزها المتبّل. وتُقدّم عادةً في الولائم والمناسبات العائلية.

أصبح هذا الطبق أحد أبرز الرموز الغذائية المعروفة في الخليل، ويعكس تقاليد الضيافة في المدينة.`,
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Qidreh.jpg?width=1000',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Qidreh.jpg',
    featured: true,
  },
  {
    id: 6,
    name: 'الزعتر والزيت',
    slug: 'zaatar-and-olive-oil',
    category: 'مأكولات شعبية',
    region: 'فلسطين',
    shortDescription: 'مزيج فلسطيني بسيط من الزعتر البلدي وزيت الزيتون، يُقدّم مع الخبز الطازج.',
    description: `يحتل الزعتر وزيت الزيتون مكانة خاصة على المائدة الفلسطينية. ويرتبط كلا المكونين ارتباطًا وثيقًا بالأرض والزراعة والحياة اليومية.

يُحضّر الزعتر عادةً من الأعشاب المجففة وبذور السمسم والسماق والملح. ويُقدّم مع زيت الزيتون والخبز الطازج.

يُؤكل هذا المزيج البسيط عادةً في وجبتي الإفطار والعشاء. كما يرتبط بموسم قطاف الزيتون وجمع الأعشاب البرية.

تتجاوز أهميته مذاقه، إذ يعكس ارتباط الفلسطيني بأرضه والحفاظ على تراث الطعام التقليدي.`,
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Za%27atar_bread.jpg?width=1000',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Za%27atar_bread.jpg',
    featured: true,
  },
  {
    id: 7,
    name: 'الكبة النابلسية',
    slug: 'nabulsi-kibbeh',
    category: 'طبق رئيسي تقليدي',
    region: 'نابلس',
    shortDescription:
      'كبة تقليدية محضرة من البرغل واللحم، ومحشوة باللحم المفروم والبصل والمكسرات، وتُقدم كطبق شعبي غني بالنكهة.',
    description: `تُعد الكبة النابلسية طبقًا فلسطينيًا تقليديًا يرتبط بالتراث الغذائي لمدينة نابلس. وتُحضّر باستخدام البرغل واللحم، حيث تُشكّل وتُحشى بمزيج شهي من اللحم المفروم المتبّل والبصل.

وقد تحتوي الحشوة أيضًا على المكسرات، مما يضيف إلى الطبق قوامًا مميزًا وغنى في النكهة. وتُشكّل حبات الكبة بعناية ثم تُطهى حتى تكتسب قوامها ونكهتها المميزين.

تعكس الكبة النابلسية تنوع الطهي المنزلي الفلسطيني وتقاليد إعداد الأطباق للتجمعات العائلية والمناسبات الخاصة.`,
    image: '',
    imageSource: '',
    featured: true,
  },
  {
    id: 8,
    name: 'الرُمانية النابلسية',
    slug: 'rummaniyeh',
    category: 'أكلة فلسطينية تراثية',
    region: 'نابلس',
    shortDescription:
      'طبق نابلسي تقليدي يُحضّر أساسًا من الباذنجان والعدس ودبس الرمان والثوم والكمون والتوابل.',
    description: `تُعد الرُمانية النابلسية من الأطباق التراثية المميزة في مدينة نابلس. وتُحضّر أساسًا من الباذنجان والعدس ودبس الرمان، إلى جانب الثوم والكمون والتوابل.

تتميز الرُمانية بمذاقها الذي يجمع بين حموضة الرمان ونكهة الباذنجان والعدس. وتُقدّم عادةً مع الخبز، وتُعد جزءًا من المطبخ التقليدي الذي تشتهر به مدينة نابلس.`,
    image: '',
    imageSource: '',
    featured: true,
  },
]

const STORAGE_KEY = 'discoverPalestineFoods'

// الأوصاف القديمة الموجودة في النسخ السابقة من البيانات.
const oldDescriptions = {
  'palestinian-musakhan':
    'طبق فلسطيني تقليدي يتكون من الدجاج والبصل والسماق وزيت الزيتون، ويُقدم عادةً فوق خبز الطابون.',
  maqluba: 'طبق شعبي يتكون من الأرز والخضروات واللحم أو الدجاج، ويُقلب في طبق التقديم بعد نضجه.',
  'nabulsi-kunafa':
    'حلوى فلسطينية شهيرة تتكون من عجينة الكنافة والجبن والقطر، وتشتهر بها مدينة نابلس.',
  'palestinian-maftoul':
    'طبق تراثي يعتمد على حبيبات المفتول المصنوعة من القمح والبرغل، ويُقدم مع مرق الحمص والدجاج.',
  'hebron-qudreh':
    'طبق تقليدي تشتهر به مدينة الخليل، يُحضّر من الأرز واللحم والحمص والتوابل ويُطهى بطريقة مميزة.',
  'zaatar-and-olive-oil':
    'من أشهر مكونات المائدة الفلسطينية، حيث يُقدم الزعتر البلدي مع زيت الزيتون والخبز الطازج.',
}

// دمج الترجمات مع البيانات الأصلية.
function enrichFood(food) {
  const translations = foodTranslations[food.slug] || {}

  return {
    ...translations,
    ...food,

    nameEn: food.nameEn || translations.nameEn || '',
    categoryEn: food.categoryEn || translations.categoryEn || '',
    regionEn: food.regionEn || translations.regionEn || '',
    shortDescriptionEn: food.shortDescriptionEn || translations.shortDescriptionEn || '',
    descriptionEn: translations.descriptionEn || food.descriptionEn || '',
  }
}

function loadFoods() {
  try {
    const savedFoods = localStorage.getItem(STORAGE_KEY)

    if (savedFoods !== null) {
      const parsedFoods = JSON.parse(savedFoods)

      if (Array.isArray(parsedFoods)) {
        const enrichedSavedFoods = parsedFoods.map((savedFood) => {
          const originalFood = originalFoods.find((food) => food.slug === savedFood.slug)

          if (!originalFood) {
            return enrichFood({
              ...savedFood,
              shortDescription: savedFood.shortDescription || savedFood.description || '',
            })
          }

          const isOldDescription = savedFood.description === oldDescriptions[savedFood.slug]

          return enrichFood({
            ...originalFood,
            ...savedFood,
            shortDescription: savedFood.shortDescription || originalFood.shortDescription,
            description: isOldDescription
              ? originalFood.description
              : originalFood.description || savedFood.description,
          })
        })

        const savedSlugs = new Set(enrichedSavedFoods.map((food) => food.slug))

        const newFoods = originalFoods.filter((food) => !savedSlugs.has(food.slug)).map(enrichFood)

        return [...enrichedSavedFoods, ...newFoods]
      }
    }
  } catch (error) {
    console.error('حدث خطأ أثناء تحميل الأكلات الشعبية:', error)
  }

  return originalFoods.map(enrichFood)
}

export const foods = reactive(loadFoods())

watch(
  foods,
  (newFoods) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newFoods))
    } catch (error) {
      console.error('حدث خطأ أثناء حفظ الأكلات الشعبية:', error)
    }
  },
  { deep: true },
)

export function addFood(foodData) {
  const newId = foods.length > 0 ? Math.max(...foods.map((food) => Number(food.id) || 0)) + 1 : 1

  const newFood = enrichFood({
    id: newId,
    ...foodData,
    shortDescription: foodData.shortDescription || foodData.description || '',
  })

  foods.push(newFood)

  return newFood
}

export function updateFood(id, updatedData) {
  const index = foods.findIndex((food) => food.id === id)

  if (index === -1) return false

  foods[index] = enrichFood({
    ...foods[index],
    ...updatedData,
    id,
  })

  return true
}

export function deleteFood(id) {
  const index = foods.findIndex((food) => food.id === id)

  if (index === -1) return false

  foods.splice(index, 1)

  return true
}
