import { reactive, watch } from 'vue'
import { API_BASE_URL } from '../services/apiConfig'

const API_URL = `${API_BASE_URL}/handicrafts`
const STORAGE_KEY = 'discoverPalestineHandicrafts'

const EMBROIDERY_SLUG = 'palestinian-embroidery'
const HIDDEN_HANDICRAFT_SLUG = 'embroidered-textiles'

const embroideryImage =
  'https://res.cloudinary.com/txv8dzhq/image/upload/v1797667954/%D8%A7%D9%84%D8%AA%D8%B7%D8%B1%D9%8A%D8%B2_%D8%A7%D9%84%D9%81%D9%84%D8%B3%D8%B7%D9%8A%D9%86%D9%8A.webp'

// أسماء الحرف بالإنجليزية
export const handicraftNamesEn = {
  'التطريز الفلسطيني': 'Palestinian Embroidery',
  'صناعة الصابون النابلسي': 'Nabulsi Soap Making',
  'صناعة الزجاج اليدوي': 'Handmade Glassmaking',
  'صناعة الفخار': 'Palestinian Pottery',
  'صناعة الخزف': 'Ceramic Art',
  'صناعة السلال والقِفف من القش': 'Straw Basket Weaving',
  'النقش على خشب الزيتون': 'Olive Wood Carving',
}

// النبذات القصيرة بالعربية
export const handicraftShortDescriptions = {
  'التطريز الفلسطيني':
    'خيوطٌ ملونة تنسج حكاية فلسطين، وتحمل بين نقوشها رموز الهوية وجمال التراث المتوارث عبر الأجيال.',

  'صناعة الصابون النابلسي':
    'من قلب نابلس، تنبع حكاية صابون زيت الزيتون الأصيل؛ صناعة عريقة تجمع بين نقاء الطبيعة ومهارة الأجداد.',

  'صناعة الزجاج اليدوي':
    'ألوان تنبض بالحياة بين أيدي الحرفيين، تتحول فيها الرمال إلى تحف زجاجية تعكس إبداع الخليل وأصالة صناعتها.',

  'صناعة الفخار':
    'من الطين تبدأ الحكاية، وبأنامل الحرفيين تتحول مادته البسيطة إلى قطع فنية تحمل روح الحياة الفلسطينية القديمة.',

  'صناعة الخزف':
    'فن يجمع بين دقة التشكيل وسحر الألوان، لتولد من القطع الخزفية أعمال فنية تنبض بالجمال والهوية.',

  'صناعة السلال والقِفف من القش':
    'من خيرات الطبيعة تولد حرفة جميلة، تنسج فيها الأيدي الفلسطينية القشّ وتحوله إلى سلال تجمع بين البساطة والإبداع.',

  'النقش على خشب الزيتون':
    'من شجرة الزيتون المباركة تنبثق تحف فنية فريدة، تنحتها الأيدي الفلسطينية بعناية لتجسد جمال الأرض وأصالة الحرفة.',
}

// النبذات القصيرة بالإنجليزية
export const handicraftShortDescriptionsEn = {
  'التطريز الفلسطيني':
    'Colorful threads tell the story of Palestine, with intricate patterns that reflect its identity and the beauty of heritage passed down through generations.',

  'صناعة الصابون النابلسي':
    'From the heart of Nablus comes authentic olive oil soap, a time-honored craft that combines the purity of nature with the skill of generations of artisans.',

  'صناعة الزجاج اليدوي':
    'In the hands of skilled artisans, glass comes alive with vibrant colors and elegant shapes, reflecting the creativity and craftsmanship of Hebron.',

  'صناعة الفخار':
    'A story that begins with clay. Palestinian artisans transform this simple natural material into handcrafted pieces inspired by traditional Palestinian life.',

  'صناعة الخزف':
    'An art that combines precise shaping with beautiful colors, creating ceramic pieces that express artistic creativity and cultural identity.',

  'صناعة السلال والقِفف من القش':
    'Using natural materials, Palestinian artisans weave straw into beautiful baskets that bring together simplicity, practicality, and creativity.',

  'النقش على خشب الزيتون':
    'The blessed olive tree becomes the source of unique handcrafted works, carefully carved by Palestinian artisans to reflect the beauty of the land and the authenticity of traditional craftsmanship.',
}

// النبذات الطويلة بالعربية
export const handicraftLongDescriptions = {
  'palestinian-embroidery': `يُعد التطريز الفلسطيني من أبرز مظاهر التراث الشعبي، فهو فن يدوي متوارث يعكس ارتباط الإنسان الفلسطيني بأرضه وهويته. اعتمدت النساء الفلسطينيات عبر الأجيال على الإبرة والخيوط الملونة لتزيين الأثواب والملابس والمفروشات، وتحويل الأقمشة البسيطة إلى قطع فنية تحمل تفاصيل من الحياة اليومية والذاكرة الشعبية.

تتميز هذه الحرفة بتنوع نقوشها وأشكالها الهندسية والزخرفية، كما تختلف بعض التصاميم والألوان من منطقة فلسطينية إلى أخرى. وتحمل النقوش دلالات جمالية وثقافية مرتبطة بالبيئة المحلية والعادات والتقاليد، مما جعل الثوب الفلسطيني علامة بارزة من علامات الهوية الوطنية.

ولا يقتصر التطريز على جمال مظهره، بل يعكس أيضًا الصبر والدقة والمهارة التي تتطلبها عملية إنجاز الغرز وتنسيق الألوان. وما زالت هذه الحرفة حاضرة في المناسبات والفعاليات التراثية، وتنتقل مهاراتها إلى الأجيال الجديدة من خلال التعلم والممارسة والمحافظة على التصاميم التقليدية.`,

  'nabulsi-soap': `تُعد صناعة الصابون النابلسي من الحرف التقليدية العريقة التي ارتبط اسمها بمدينة نابلس، واشتهرت باستخدام زيت الزيتون الفلسطيني بوصفه المكوّن الأساسي في صناعة الصابون. وقد اكتسب هذا المنتج مكانة مميزة بفضل ارتباطه بالبيئة الزراعية الفلسطينية وبخبرة الحرفيين الذين تناقلوا أسرار الصناعة وأساليبها عبر الأجيال.

تبدأ عملية التصنيع بتحضير المكونات وخلط زيت الزيتون مع المواد اللازمة للتصبّن، ثم يُطهى الخليط ويُتابع الحرفيون مراحل تحضيره حتى يصل إلى القوام المناسب. بعد ذلك يُفرد الصابون ويُترك حتى يتماسك، ثم يُقطّع إلى قطع منتظمة ويُرتّب بطريقة تسمح بتجفيفه واكتمال عملية التصنيع.

ولا تمثل هذه الصناعة مجرد إنتاج لمنتج يومي، بل تشكل جزءًا من الذاكرة الاقتصادية والاجتماعية لمدينة نابلس. فقد ارتبطت بها عائلات وحرفيون ومصانع تقليدية، وأصبحت رمزًا من رموز المدينة ومن مظاهر المحافظة على الحرف الفلسطينية الأصيلة.`,

  'handmade-glass': `ترتبط صناعة الزجاج اليدوي في فلسطين، وخاصة في مدينة الخليل، بتاريخ طويل من المهارة الحرفية والإبداع الفني. وتقوم هذه الحرفة على تحويل الزجاج الخام إلى أوانٍ وقطع زخرفية متعددة الأشكال والألوان، من خلال عمليات دقيقة تحتاج إلى خبرة وممارسة وقدرة على التحكم في المادة أثناء تشكيلها.

يعمل الحرفي على تسخين الزجاج حتى يصبح قابلًا للتشكيل، ثم يستخدم أدوات خاصة لتكوين الشكل المطلوب، سواء كان مزهرية أو إناءً أو قطعة زينة. وتُضاف الألوان والزخارف وفق التصميم المراد تنفيذه، لتكتسب القطعة طابعها الفني المميز. وتتطلب هذه المراحل دقة كبيرة وتناسقًا بين حركة اليد ودرجة الحرارة وسرعة العمل.

وتتميز المنتجات الزجاجية الفلسطينية بتنوع ألوانها وأشكالها، وتعكس جانبًا من الإبداع الذي اشتهرت به ورش الحرفيين في الخليل. وما زالت هذه الصناعة تمثل جزءًا مهمًا من التراث الحرفي الفلسطيني، وتُظهر قدرة الحرف التقليدية على الجمع بين الوظيفة العملية والقيمة الجمالية.`,

  'palestinian-pottery': `تُعد صناعة الفخار من أقدم الحرف اليدوية التي عرفها الإنسان الفلسطيني، فقد ارتبطت بحاجاته اليومية وبالبيئة التي وفرت الطين والمواد الطبيعية اللازمة للإنتاج. واعتمد الحرفيون على مهارات متوارثة لتحويل الطين إلى أوانٍ وأدوات منزلية وجرار وأشكال متنوعة تجمع بين الاستخدام العملي والبساطة الجمالية.

تبدأ صناعة القطعة الفخارية باختيار الطين المناسب وتنقيته وإعداده، ثم يُعجن حتى يصبح متماسكًا وقابلًا للتشكيل. بعد ذلك يستخدم الحرفي يديه أو دولاب الفخار لتكوين الشكل المطلوب، ويترك القطعة لتجف قبل إدخالها إلى الفرن لحرقها واكتسابها الصلابة والمتانة.

وتعكس هذه الحرفة علاقة الإنسان الفلسطيني بموارده الطبيعية وقدرته على الاستفادة منها في حياته اليومية. كما تحمل المنتجات الفخارية قيمة تراثية وفنية، لأنها تحفظ أساليب إنتاج تقليدية استمرت عبر أجيال من الحرفيين، وما زالت حاضرة في بعض الورش والمشغولات التراثية.`,

  'palestinian-ceramics': `تمثل صناعة الخزف جانبًا فنيًا مميزًا من الحرف اليدوية الفلسطينية، إذ تجمع بين مهارة تشكيل الطين ودقة الزخرفة وتناسق الألوان. وتتيح هذه الحرفة للحرفيين إنتاج قطع متنوعة مثل الأطباق والمزهريات والأواني واللوحات الزخرفية، التي تحمل طابعًا جماليًا يعكس الذوق الفني والتراث المحلي.

تمر صناعة الخزف بعدة مراحل تبدأ بإعداد الطين وتشكيله باليد أو باستخدام الأدوات المخصصة، ثم تُترك القطع لتجف وتُحرق في أفران خاصة حتى تكتسب الصلابة الأولية. بعد ذلك يمكن تزيينها بالألوان والرسومات وإضافة طبقات التزجيج التي تمنحها مظهرًا لامعًا وتحمي سطحها، ثم تُحرق مرة أخرى وفق متطلبات التصنيع.

وتتميز هذه الحرفة بإمكانية الجمع بين الأشكال التقليدية والتصاميم الحديثة، مع المحافظة على اللمسات الفنية المستوحاة من البيئة الفلسطينية. ولهذا تُعد صناعة الخزف مساحة يلتقي فيها التراث بالإبداع، وتتحول فيها المواد الطبيعية إلى أعمال فنية تحمل قيمة جمالية وثقافية.`,

  'palestinian-straw-baskets': `تُعد صناعة السلال والقِفف من القش من الحرف اليدوية التقليدية التي تعتمد على الاستفادة من المواد النباتية المتوفرة في البيئة المحلية. وقد ارتبطت هذه الحرفة بالحياة الريفية والزراعية، حيث استخدمت السلال في حمل المحاصيل وحفظ بعض المنتجات ونقل الأدوات والاحتياجات اليومية.

تبدأ عملية التصنيع بجمع القش أو المواد النباتية المناسبة وتجهيزها من خلال التنظيف والتجفيف والفرز. ثم تُرتب الخامات وتُنسج يدويًا بأساليب متتابعة، حيث تتداخل الألياف وتتشابك لتكوين قاعدة السلة وجوانبها، مع إضافة المقابض أو الزخارف بحسب التصميم المطلوب.

وتختلف أشكال السلال وأحجامها وفق الغرض من استخدامها والمواد المتاحة ومهارة الحرفي. وتمثل هذه الحرفة مثالًا على ارتباط الصناعات الشعبية بالطبيعة، وعلى قدرة الأيدي الفلسطينية على تحويل الخامات البسيطة إلى منتجات نافعة وجميلة. كما تسهم المحافظة عليها في إبقاء المهارات التقليدية حاضرة في الذاكرة الثقافية الفلسطينية.`,

  'olive-wood-carving': `تُعد حرفة النقش على خشب الزيتون من الأشغال اليدوية المرتبطة بالتراث الفلسطيني، وترتبط بصورة خاصة بالمناطق التي تشتهر بأشجار الزيتون وبالأعمال الفنية المصنوعة من أخشابها. ويتميز خشب الزيتون بتنوع عروقه وألوانه وصلابته، مما يجعله مادة مناسبة لصناعة القطع الفنية والزخرفية التي تجمع بين جمال الخامة ومهارة النحت.

تبدأ مراحل العمل باختيار قطعة الخشب المناسبة، ثم تنظيفها وتجهيزها وتحديد الشكل المراد تنفيذه. يستخدم الحرفي أدوات النحت والتشكيل لإزالة الأجزاء الزائدة وإظهار التفاصيل المطلوبة، ثم تأتي مرحلة الصقل والتنعيم لإبراز العروق الطبيعية للخشب وتحسين ملمسه ومظهره النهائي.

تتنوع المنتجات المصنوعة من خشب الزيتون بين المجسمات والتحف والصناديق وقطع الزينة وبعض الأدوات المنزلية. ولا تقتصر قيمة هذه الحرفة على المنتجات نفسها، بل تمتد إلى ما تحمله شجرة الزيتون من رمزية ومكانة في الثقافة الفلسطينية، لتصبح القطع المنحوتة تعبيرًا فنيًا عن الارتباط بالأرض والمحافظة على المهارات الحرفية المتوارثة.`,
}

// النبذات الطويلة بالإنجليزية
export const handicraftLongDescriptionsEn = {
  'palestinian-embroidery': `Palestinian embroidery is one of the most distinctive expressions of Palestinian folk heritage. This traditional handcraft reflects the deep connection between the Palestinian people, their land, and their cultural identity. For generations, Palestinian women have used needles and colorful threads to decorate dresses, clothing, and household textiles, transforming simple fabrics into artistic pieces that preserve details of everyday life and collective memory.

This craft is known for its diverse patterns, geometric designs, and decorative motifs. Designs and colors vary across Palestinian regions, with patterns often reflecting local environments, customs, and traditions. The embroidered Palestinian dress has therefore become a recognizable symbol of national and cultural identity.

Beyond its visual beauty, embroidery represents patience, precision, and the skill required to create intricate stitches and coordinate colors. Today, this craft remains present at cultural celebrations and heritage events. Its techniques continue to be passed on to new generations through learning, practice, and the preservation of traditional designs.`,

  'nabulsi-soap': `Nabulsi soap making is one of Palestine's long-established traditional crafts, closely associated with the city of Nablus. It is renowned for using Palestinian olive oil as its main ingredient. The soap has earned a distinctive place in Palestinian heritage through its connection to local agriculture and the expertise of artisans who have passed down their knowledge and production methods through generations.

The process begins with preparing the ingredients and combining olive oil with the materials needed for saponification. The mixture is then cooked and carefully monitored until it reaches the appropriate consistency. Afterward, the soap is spread out and left to solidify before being cut into uniform bars and arranged for drying and completion.

This craft represents more than the production of an everyday product. It forms part of Nablus's economic and social memory. Families, artisans, and traditional factories have long been associated with the industry, making Nabulsi soap an enduring symbol of the city and an important example of preserving authentic Palestinian crafts.`,

  'handmade-glass': `Handmade glassmaking in Palestine, particularly in Hebron, has a long history shaped by craftsmanship and artistic creativity. The craft transforms raw glass into vessels and decorative objects in a variety of shapes and colors. It requires experience, practice, and precise control of the material throughout the shaping process.

The artisan heats the glass until it becomes workable, then uses specialized tools to form the desired shape, whether a vase, a vessel, or a decorative object. Colors and decorative details are added according to the intended design, giving each piece its distinctive artistic character. These stages require precision and coordination between hand movements, temperature, and working speed.

Palestinian glass products are known for their varied colors and forms, reflecting the creativity for which Hebron's artisan workshops are recognized. This industry remains an important part of Palestinian craft heritage and demonstrates how traditional crafts can combine practical function with artistic value.`,

  'palestinian-pottery': `Pottery is one of the oldest handicrafts known in Palestine. It developed in response to everyday needs and made use of the clay and natural materials available in the local environment. Through skills passed down over generations, artisans transformed clay into vessels, household utensils, jars, and other objects that combine practical use with simple beauty.

The process begins by selecting, cleaning, and preparing suitable clay. The clay is kneaded until it becomes consistent and easy to shape. The artisan then uses their hands or a pottery wheel to form the desired object. It is left to dry before being placed in a kiln, where firing gives it strength and durability.

This craft reflects the relationship between Palestinian communities and their natural resources, as well as their ability to make practical use of them. Pottery also carries artistic and cultural value because it preserves traditional production methods maintained by generations of artisans. These methods continue to be practiced in some workshops and heritage craft settings.`,

  'palestinian-ceramics': `Ceramic making represents a distinctive artistic aspect of Palestinian handicrafts. It brings together the skill of shaping clay, the precision of decoration, and the harmony of colors. Artisans use this craft to create a wide range of objects, including plates, vases, vessels, and decorative panels, each reflecting local artistic taste and cultural heritage.

The process involves several stages. It begins with preparing the clay and shaping it by hand or with specialized tools. The pieces are then left to dry and fired in kilns to gain their initial strength. They may subsequently be decorated with colors and designs and coated with glaze, which gives the surface a glossy appearance and provides protection. A further firing completes the process according to the requirements of the piece.

This craft allows traditional forms to be combined with contemporary designs while retaining artistic touches inspired by the Palestinian environment. Ceramic making is therefore a meeting point between heritage and creativity, transforming natural materials into works with artistic and cultural value.`,

  'palestinian-straw-baskets': `Straw basket weaving is a traditional Palestinian handicraft that makes use of plant materials available in the local environment. It has long been associated with rural and agricultural life, where baskets were used to carry crops, store products, and transport tools and everyday necessities.

The process begins with collecting suitable straw or other plant materials and preparing them through cleaning, drying, and sorting. The materials are then arranged and woven by hand using successive techniques. The fibers overlap and interlace to form the base and sides of the basket, while handles and decorative details may be added according to the intended design.

Baskets vary in shape and size depending on their purpose, the available materials, and the artisan's skill. This craft demonstrates the close relationship between traditional industries and nature, as well as the ability of Palestinian artisans to transform simple materials into useful and attractive products. Preserving this craft also helps keep traditional skills alive in Palestinian cultural memory.`,

  'olive-wood-carving': `Olive wood carving is a traditional Palestinian handicraft, particularly associated with areas known for their olive trees and the artistic objects made from their wood. Olive wood is distinguished by its varied grain patterns, colors, and strength, making it suitable for decorative and artistic pieces that combine the natural beauty of the material with the artisan's carving skills.

The process begins with selecting a suitable piece of wood, cleaning and preparing it, and marking the intended design. The artisan uses carving and shaping tools to remove excess material and reveal the desired details. The piece is then polished and smoothed to highlight the wood's natural grain and improve its final texture and appearance.

Olive wood products include figurines, ornaments, boxes, decorative objects, and some household items. The value of this craft extends beyond the objects themselves: the olive tree holds deep symbolic and cultural significance in Palestine. Carved pieces therefore become artistic expressions of the connection to the land and the preservation of inherited craftsmanship.`,
}

export const handicraftImageOverrides = {
  'التطريز الفلسطيني': embroideryImage,

  'صناعة الخزف':
    'https://res.cloudinary.com/txv8dzhq/image/upload/v1797668163/%D8%A7%D9%84%D8%AE%D8%B2%D9%81.png',

  'صناعة الفخار':
    'https://res.cloudinary.com/txv8dzhq/image/upload/v1797667956/%D8%B5%D9%86%D8%A7%D8%B9%D8%A9_%D8%A7%D9%84%D9%81%D8%AE%D8%A7%D8%B1.webp',

  'صناعة الزجاج اليدوي':
    'https://res.cloudinary.com/txv8dzhq/image/upload/v1797667958/%D8%B5%D9%86%D8%A7%D8%B9%D8%A9_%D8%A7%D9%84%D8%B2%D8%AC%D8%A7%D8%AC.webp',

  'صناعة الصابون النابلسي':
    'https://res.cloudinary.com/txv8dzhq/image/upload/v1797667954/%D8%A7%D9%84%D8%B5%D8%A7%D8%A8%D9%88%D9%86_%D8%A7%D9%84%D9%86%D8%A7%D8%A8%D9%84%D8%B3%D9%8A.webp',
}

function createShortDescription(description, maxLength = 120) {
  const text = String(description || '').trim()

  if (!text) return ''
  if (text.length <= maxLength) return text

  const shortened = text.slice(0, maxLength)
  const lastSpace = shortened.lastIndexOf(' ')

  return `${shortened.slice(0, lastSpace > 70 ? lastSpace : maxLength).trim()}...`
}

function applyHandicraftOverrides(item) {
  const name = String(item.name || '').trim()
  const slug = String(item.slug || '').trim()

  return {
    ...item,

    nameEn: item.nameEn || handicraftNamesEn[name] || '',

    description: handicraftLongDescriptions[slug] || item.description || '',
    descriptionEn: handicraftLongDescriptionsEn[slug] || item.descriptionEn || '',

    shortDescription:
      handicraftShortDescriptions[name] ||
      item.shortDescription ||
      createShortDescription(item.description),

    shortDescriptionEn: handicraftShortDescriptionsEn[name] || item.shortDescriptionEn || '',

    image: handicraftImageOverrides[name] || item.image || '',
  }
}

const originalHandicrafts = [
  {
    id: 27,
    name: 'التطريز الفلسطيني',
    nameEn: 'Palestinian Embroidery',
    slug: EMBROIDERY_SLUG,
    category: 'تطريز يدوي',
    region: 'فلسطين',
    description: handicraftLongDescriptions[EMBROIDERY_SLUG],
    descriptionEn: handicraftLongDescriptionsEn[EMBROIDERY_SLUG],
    image: embroideryImage,
    featured: true,
  },
  {
    id: 28,
    name: 'صناعة الصابون النابلسي',
    nameEn: 'Nabulsi Soap Making',
    slug: 'nabulsi-soap',
    category: 'صناعة تقليدية',
    region: 'نابلس',
    description: handicraftLongDescriptions['nabulsi-soap'],
    descriptionEn: handicraftLongDescriptionsEn['nabulsi-soap'],
    image: handicraftImageOverrides['صناعة الصابون النابلسي'],
    featured: true,
  },
  {
    id: 29,
    name: 'صناعة الزجاج اليدوي',
    nameEn: 'Handmade Glassmaking',
    slug: 'handmade-glass',
    category: 'صناعة يدوية',
    region: 'الخليل',
    description: handicraftLongDescriptions['handmade-glass'],
    descriptionEn: handicraftLongDescriptionsEn['handmade-glass'],
    image: handicraftImageOverrides['صناعة الزجاج اليدوي'],
    featured: true,
  },
  {
    id: 30,
    name: 'صناعة الفخار',
    nameEn: 'Palestinian Pottery',
    slug: 'palestinian-pottery',
    category: 'حرفة تقليدية',
    region: 'فلسطين',
    description: handicraftLongDescriptions['palestinian-pottery'],
    descriptionEn: handicraftLongDescriptionsEn['palestinian-pottery'],
    image: handicraftImageOverrides['صناعة الفخار'],
    featured: true,
  },
  {
    id: 31,
    name: 'صناعة الخزف',
    nameEn: 'Ceramic Art',
    slug: 'palestinian-ceramics',
    category: 'فن تشكيلي',
    region: 'الخليل',
    description: handicraftLongDescriptions['palestinian-ceramics'],
    descriptionEn: handicraftLongDescriptionsEn['palestinian-ceramics'],
    image: handicraftImageOverrides['صناعة الخزف'],
    featured: true,
  },
  {
    id: 33,
    name: 'صناعة السلال والقِفف من القش',
    nameEn: 'Straw Basket Weaving',
    slug: 'palestinian-straw-baskets',
    category: 'صناعة يدوية تراثية',
    region: 'فلسطين',
    description: handicraftLongDescriptions['palestinian-straw-baskets'],
    descriptionEn: handicraftLongDescriptionsEn['palestinian-straw-baskets'],
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Palestinian%20straw%20basket.jpg?width=1000',
    featured: true,
  },
  {
    id: 34,
    name: 'النقش على خشب الزيتون',
    nameEn: 'Olive Wood Carving',
    slug: 'olive-wood-carving',
    category: 'أشغال خشبية',
    region: 'بيت لحم',
    description: handicraftLongDescriptions['olive-wood-carving'],
    descriptionEn: handicraftLongDescriptionsEn['olive-wood-carving'],
    image:
      'https://res.cloudinary.com/txv8dzhq/image/upload/v1797665459/%D8%A7%D9%84%D9%86%D9%82%D8%B4_%D8%B9%D9%84%D9%89_%D8%A7%D9%84%D8%B2%D9%8A%D8%AA%D9%88%D9%86.webp',
    featured: true,
  },
]

function prepareHandicraft(item) {
  const name = String(item.name || item.title_ar || '').trim()
  const slug = String(item.slug || '').trim()
  const fullDescription = String(item.description || '').trim()
  const savedShortDescription = String(item.shortDescription || item.short_description || '').trim()

  return applyHandicraftOverrides({
    ...item,
    name,
    nameEn: item.nameEn || item.title_en || handicraftNamesEn[name] || '',
    slug,

    description: handicraftLongDescriptions[slug] || fullDescription,
    descriptionEn:
      handicraftLongDescriptionsEn[slug] || item.descriptionEn || item.description_en || '',

    shortDescription:
      handicraftShortDescriptions[name] ||
      savedShortDescription ||
      createShortDescription(fullDescription),

    shortDescriptionEn:
      handicraftShortDescriptionsEn[name] ||
      item.shortDescriptionEn ||
      item.short_description_en ||
      '',
  })
}

function isVisibleHandicraft(item) {
  return item.slug !== HIDDEN_HANDICRAFT_SLUG
}

function loadHandicrafts() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY)

    if (savedData) {
      const parsedData = JSON.parse(savedData)

      if (Array.isArray(parsedData)) {
        return parsedData.filter(isVisibleHandicraft).map(prepareHandicraft)
      }
    }
  } catch (error) {
    console.error('Error loading handicrafts:', error)
  }

  return originalHandicrafts.map(prepareHandicraft)
}

export const handicrafts = reactive(loadHandicrafts())

function formatHandicraft(item) {
  const extraData = item.extra_data && typeof item.extra_data === 'object' ? item.extra_data : {}

  const fullDescription = String(item.description || '').trim()
  const shortDescription = String(item.short_description || '').trim()
  const name = item.title_ar || item.title_en || ''

  return applyHandicraftOverrides({
    id: item.id,
    name,
    nameEn: item.title_en || handicraftNamesEn[name] || '',
    slug: item.slug || '',

    category: name === 'التطريز الفلسطيني' ? 'تطريز يدوي' : extraData.category || 'حرفة يدوية',

    region: extraData.region || 'فلسطين',

    description: handicraftLongDescriptions[item.slug] || fullDescription,

    descriptionEn: handicraftLongDescriptionsEn[item.slug] || item.description_en || '',

    shortDescription:
      handicraftShortDescriptions[name] ||
      shortDescription ||
      createShortDescription(fullDescription),

    shortDescriptionEn: handicraftShortDescriptionsEn[name] || item.short_description_en || '',

    image: item.image || '',
    featured: Boolean(extraData.featured),
  })
}

export async function fetchHandicrafts() {
  try {
    const response = await fetch(API_URL, {
      headers: {
        Accept: 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`)
    }

    const result = await response.json()

    if (!result.success || !Array.isArray(result.data)) {
      throw new Error('استجابة API غير صحيحة')
    }

    const fetchedHandicrafts = result.data
      .filter((item) => item.status === 'published' && item.slug !== HIDDEN_HANDICRAFT_SLUG)
      .map(formatHandicraft)

    handicrafts.splice(0, handicrafts.length, ...fetchedHandicrafts)

    return true
  } catch (error) {
    console.error('Error fetching handicrafts:', error)
    return false
  }
}

watch(
  handicrafts,
  (newValue) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newValue))
    } catch (error) {
      console.error('Error saving handicrafts:', error)
    }
  },
  { deep: true },
)

export function addHandicraft(handicraft) {
  if (handicraft.slug === HIDDEN_HANDICRAFT_SLUG) return

  const newId =
    handicrafts.length > 0 ? Math.max(...handicrafts.map((item) => Number(item.id) || 0)) + 1 : 1

  handicrafts.push(
    prepareHandicraft({
      ...handicraft,
      id: newId,
    }),
  )
}

export function updateHandicraft(id, updatedData) {
  const index = handicrafts.findIndex((item) => item.id === id)

  if (index !== -1) {
    handicrafts[index] = prepareHandicraft({
      ...handicrafts[index],
      ...updatedData,
      id,
    })
  }
}

export function deleteHandicraft(id) {
  const index = handicrafts.findIndex((item) => item.id === id)

  if (index !== -1) {
    handicrafts.splice(index, 1)
  }
}
