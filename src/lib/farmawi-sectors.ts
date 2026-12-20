import type { FarmawiLang } from '@/lib/farmawi-i18n';

export interface FarmawiServiceCategory {
  id: string;
  title: string;
  subtitle: string;
  desc: string;
  badge: string;
  services: Array<{
    name: string;
    detail: string;
  }>;
  siwifyPath?: string;
}

export const FARMAWI_MENU_CATEGORIES: FarmawiServiceCategory[] = [
  {
    id: 'agriculture_industry',
    title: 'الزراعة والموارد الطبيعية والإنتاج',
    subtitle: 'التخصص الأساسي — البذور والتربة والمياه',
    desc: 'منظومة زراعية وصناعية متكاملة في سيوة تبدأ من فحص التربة والمياه وحتى المعالجة والتعبئة والتصدير.',
    badge: 'أساسي',
    siwifyPath: '/siwa?category=agriculture_industry',
    services: [
      { name: 'معصرة زيتون وتصنيع الزيوت', detail: 'عصر على البارد وتعبئة فاخرة لرفع القيمة المضافة للمحصول.' },
      { name: 'مصنع معالجة وتعبئة التمور', detail: 'فرز، تبخير، وتجفيف تمور سيوة للتصدير والسوق المحلي.' },
      { name: 'مصنع أعشاب عطرية وطبية', detail: 'زراعة وتجفيف وتقطير النباتات الطبية والعطرية العضوية.' },
      { name: 'تحليل التربة والمياه والآبار', detail: 'دراسات الملوحة، التصرف المائي، واختيار البذور والشتلات المناسبة.' },
      { name: 'مصنع استخلاص وتكرير الملح', detail: 'استثمار الملاحات الطبيعية في سيوة.' },
      { name: 'مصنع تعبئة مياه معدنية طبيعية', detail: 'استغلال العيون والآبار الجوفية المعتمدة.' },
    ],
  },
  {
    id: 'investment_parent',
    title: 'الاستثمار وتطوير رأس المال',
    subtitle: 'هيكلة الصفقات والقيمة المضافة',
    desc: 'تحويل الأراضي الزراعية إلى أصول مدرّة للدخل تتفوق على العقار والذهب والودائع عبر الزمن.',
    badge: 'استثمار',
    siwifyPath: '/siwa-invest',
    services: [
      { name: 'دراسات الجدوى الزراعية والمالية', detail: 'نماذج تدفق نقدي ومقارنة العائد مقابل التضخم.' },
      { name: 'إدارة صفقات المشاركة والوساطة (OTK)', detail: 'حماية البيانات والإحداثيات والتحقق الميداني من 6 نقاط.' },
      { name: 'غرف العقود الخاصة (CONTR)', detail: 'صياغة عقود الوساطة والعمولة واسترداد المصروفات الإعلانية.' },
      { name: 'محاكي الاستثمار الزمني', detail: 'قياس أثر الزمن وتغيرات السوق على الأصول الزراعية.' },
    ],
  },
  {
    id: 'real_estate',
    title: 'العقار والمشروعات',
    subtitle: 'الأراضي والمخازن والوحدات التجارية',
    desc: 'تطوير المساحات التجارية ومخازن الدعم اللوجستي والمشروعات السكنية الداعمة للاستثمار في الواحة.',
    badge: 'تكاملي',
    siwifyPath: '/properties',
    services: [
      { name: 'وحدات تجارية ومراكز توزيع', detail: 'نقاط بيع لمستلزمات الإنتاج والمحاصيل في قلب الواحة.' },
      { name: 'كمبوندات وفيلات وشاليهات', detail: 'أصول عقارية متكاملة في سيوة والساحل ومصر.' },
      { name: 'مخازن ومستودعات زراعية', detail: 'تخزين معدات الري والأسمدة والمحاصيل الجافة.' },
    ],
  },
  {
    id: 'logistics',
    title: 'الخدمات اللوجستية والنقل',
    subtitle: 'ربط المزارع بالأسواق والموانئ',
    desc: 'حلول نقل المحاصيل والمعدات والرحلات البرية من وإلى واحة سيوة.',
    badge: 'لوجستيات',
    siwifyPath: '/transportation',
    services: [
      { name: 'شحن المحاصيل والنقل المبرد', detail: 'نقل التمور والزيوت والأعشاب إلى القاهرة والموانئ.' },
      { name: 'نقل المعدات الثقيلة ومستلزمات الآبار', detail: 'توفير اللوجستيات لمواقع الاستصلاح البعيدة.' },
      { name: 'تحويلات ونقل الدفع الرباعي (4x4)', detail: 'جولات المعاينة الميدانية في المراقي وأغورمي والمناطق الصحراوية.' },
    ],
  },
  {
    id: 'accommodation',
    title: 'الإقامة والنزل البيئية',
    subtitle: 'سياحة بيئية متكاملة مع المزارع',
    desc: 'نزل بيئية مبنية بالكرشيف ومخيمات صحراوية وبيوت ضيافة تدعم الزيارات الاستثمارية والسياحية.',
    badge: 'سياحة',
    siwifyPath: '/accommodations',
    services: [
      { name: 'نزل بيئية تقليدية (كرشيف)', detail: 'إقامة مستدامة متناغمة مع البيئة الزراعية.' },
      { name: 'مخيمات صحراوية وفنادق', detail: 'استضافة المستثمرين والوفود الميدانية في سيوة.' },
      { name: 'بيوت ضيافة وفيلات زراعية', detail: 'نموذج السياحة الريفية المدمجة داخل المزارع.' },
    ],
  },
  {
    id: 'food',
    title: 'الطعام والمشروبات',
    subtitle: 'من المزرعة إلى المائدة السيوية',
    desc: 'مطابخ سيوية تقليدية ومطاعم تعتمد على المنتجات العضوية المحلية من زيتون وتمور وأعشاب.',
    badge: 'ضيافة',
    siwifyPath: '/restaurants',
    services: [
      { name: 'مطابخ سيوية تقليدية', detail: 'تقديم الأطباق المحلية المعتمدة على المحاصيل العضوية.' },
      { name: 'مقاهي وعصائر ومخابز', detail: 'خدمات ضيافة للزوار والمستثمرين.' },
    ],
  },
  {
    id: 'adventure',
    title: 'السفر والرحلات',
    subtitle: 'استكشاف الواحة وبحر الرمال',
    desc: 'رحلات سفاري 4x4 وبحيرات الملح وتنظيم الزيارات الميدانية الشاملة في سيوة.',
    badge: 'رحلات',
    siwifyPath: '/activities',
    services: [
      { name: 'سفاري صحراوي بالدفع الرباعي', detail: 'استكشاف بحر الرمال الأعظم والواحات المحيطة.' },
      { name: 'رحلات بحيرات الملح وركوب الجمال', detail: 'تجارب سياحية أصيلة بالتعاون مع منظمي الرحلات.' },
      { name: 'وكالات سفر ومنظمو رحلات', detail: 'تنسيق رحلات مجموعات المستثمرين والزوار.' },
    ],
  },
  {
    id: 'wellness',
    title: 'الصحة والعافية',
    subtitle: 'السياحة العلاجية في سيوة',
    desc: 'الحمام الرملي العلاجي وغرف الملح والعيون الساخنة ذات الشهرة العالمية.',
    badge: 'عافية',
    siwifyPath: '/siwa-retreats',
    services: [
      { name: 'الحمام الرملي العلاجي', detail: 'برامج استشفاء موسمية في رمال جبل الدكرور.' },
      { name: 'العلاج بغرف الملح والعيون الساخنة', detail: 'مراكز استشفاء طبيعي مرتبطة بموارد الواحة.' },
    ],
  },
  {
    id: 'retreats',
    title: 'الخلوات والاستجمام',
    subtitle: 'برامج الاستشفاء والزراعة البيئية',
    desc: 'خلوات هادئة وسط بساتين النخيل والزيتون بعيداً عن ضوضاء المدن.',
    badge: 'استجمام',
    siwifyPath: '/siwa-retreats',
    services: [
      { name: 'خلوات بيئية وسط المزارع', detail: 'دمج الإقامة الهادئة مع التجارب الزراعية العضوية.' },
    ],
  },
  {
    id: 'crafts',
    title: 'التجارة والحرف',
    subtitle: 'المنتجات السيوية والتصدير الحرفي',
    desc: 'دعم الحرف اليدوية السيوية ومنتجات السعف والملح الصخري وتجارتها.',
    badge: 'تجارة',
    siwifyPath: '/siwa-craft',
    services: [
      { name: 'حرف السعف والكليم والملح الصخري', detail: 'تعبئة وتسويق المنتجات الحرفية والتراثية.' },
    ],
  },
  {
    id: 'arts_culture',
    title: 'الفنون والثقافة والتراث',
    subtitle: 'تراث شالي والمعابد والبيئة',
    desc: 'جولات التراث التاريخي ومراقبة الطيور والأنشطة الثقافية في الواحة.',
    badge: 'تراث',
    siwifyPath: '/activities',
    services: [
      { name: 'جولات التراث التاريخي ومراقبة الطيور', detail: 'برامج ثقافية وبيئية متخصصة.' },
    ],
  },
  {
    id: 'education_research',
    title: 'التعليم والبحث والدراسات الميدانية',
    subtitle: 'أبحاث التربة والمياه والمحاصيل',
    desc: 'دراسات علمية وتجارب حقلية لتحسين إنتاجية الفدان وترشيد استهلاك المياه.',
    badge: 'أبحاث',
    services: [
      { name: 'الدراسات الحقلية وتحسين السلالات', detail: 'شراكات بحثية لرفع جودة الإنتاج الزراعي في سيوة.' },
    ],
  },
  {
    id: 'events_entertainment',
    title: 'الفعاليات والترفيه والمهرجانات',
    subtitle: 'مواسم الحصاد والملتقيات الاستثمارية',
    desc: 'تنظيم مهرجانات التمور والزيتون ولقاءات المستثمرين في الواحة.',
    badge: 'فعاليات',
    services: [
      { name: 'مواسم الحصاد والملتقيات الاستثمارية', detail: 'عروض ميدانية للمنتجات والأصول الزراعية.' },
    ],
  },
  {
    id: 'media_content',
    title: 'الإعلام والمحتوى والتسويق الرقمي',
    subtitle: 'الشراكة الدعائية مع siwify.com',
    desc: 'توثيق الأصول بالفيديو والدرون، وإدارة الحملات الإعلانية وتوزيع محتوى الوحدات.',
    badge: 'دعاية',
    services: [
      { name: 'توثيق ميداني وحملات رقمية (siwify.com)', detail: 'إنتاج بطاقات المشاركة وفيديوهات يوتيوب للتسويق العقاري والزراعي.' },
    ],
  },
  {
    id: 'services_professional',
    title: 'الخدمات المهنية وخدمات الأعمال',
    subtitle: 'التقنين القانوني والاستشارات الهندسية',
    desc: 'دعم إجراءات التقنين، العقود، التقييم، والطاقة الشمسية للمزارع والمشروعات.',
    badge: 'مهني',
    services: [
      { name: 'الاستشارات القانونية وملفات التقنين', detail: 'متابعة ملفات التمليك والعقد الأزرق والتقنين.' },
      { name: 'حلول الطاقة الشمسية والهجين', detail: 'تصميم وتركيب محطات ضخ المياه بالطاقة الشمسية.' },
    ],
  },
];

const SECTOR_TRANSLATIONS: Record<
  'en' | 'nl',
  Record<string, Pick<FarmawiServiceCategory, 'title' | 'subtitle' | 'desc' | 'badge'>>
> = {
  en: {
    agriculture_industry: {
      title: 'Agriculture, Natural Resources & Production',
      subtitle: 'Core Focus — Seeds, Soil & Water',
      desc: 'Integrated agricultural and industrial ecosystem in Siwa from soil & water testing to processing, packaging, and export.',
      badge: 'Core',
    },
    investment_parent: {
      title: 'Investment & Capital Development',
      subtitle: 'Deal Structuring & Value Creation',
      desc: 'Transforming farmland into income-generating assets outperforming real estate, gold, and deposits over time.',
      badge: 'Invest',
    },
    real_estate: {
      title: 'Real Estate & Developments',
      subtitle: 'Land, Warehouses & Commercial Units',
      desc: 'Commercial spaces, logistics warehouses, and residential developments supporting oasis investments.',
      badge: 'Partner',
    },
    logistics: {
      title: 'Logistics & Transport',
      subtitle: 'Connecting Farms to Markets & Ports',
      desc: 'Freight transport for crops, equipment, and 4x4 field inspection transfers to and from Siwa Oasis.',
      badge: 'Logistics',
    },
    accommodation: {
      title: 'Accommodation & Eco-Lodges',
      subtitle: 'Agri-Integrated Eco-Tourism',
      desc: 'Traditional kershef eco-lodges, desert camps, and guesthouses supporting investor and tourist visits.',
      badge: 'Tourism',
    },
    food: {
      title: 'Food & Beverage',
      subtitle: 'Farm to Siwan Table',
      desc: 'Traditional Siwan kitchens and cafes powered by local organic olives, dates, and herbs.',
      badge: 'Dining',
    },
    adventure: {
      title: 'Travel & Excursions',
      subtitle: 'Oasis & Sand Sea Exploration',
      desc: '4x4 desert safaris, salt lake tours, and organized investor field visits across Siwa.',
      badge: 'Tours',
    },
    wellness: {
      title: 'Health & Wellness',
      subtitle: 'Therapeutic Tourism in Siwa',
      desc: 'World-renowned sand baths, salt caves, and natural hot springs.',
      badge: 'Wellness',
    },
    retreats: {
      title: 'Retreats & Recovery',
      subtitle: 'Wellness & Eco-Farm Stays',
      desc: 'Quiet retreats surrounded by palm and olive groves away from city noise.',
      badge: 'Retreats',
    },
    crafts: {
      title: 'Trade & Crafts',
      subtitle: 'Siwan Products & Artisan Export',
      desc: 'Supporting traditional Siwan crafts, palm weaving, and rock salt products.',
      badge: 'Trade',
    },
    arts_culture: {
      title: 'Arts, Culture & Heritage',
      subtitle: 'Shali Heritage, Temples & Nature',
      desc: 'Historical heritage tours, bird watching, and cultural activities in the oasis.',
      badge: 'Heritage',
    },
    education_research: {
      title: 'Education, Research & Field Studies',
      subtitle: 'Soil, Water & Crop Research',
      desc: 'Scientific field studies improving yield per acre and water efficiency.',
      badge: 'Research',
    },
    events_entertainment: {
      title: 'Events & Festivals',
      subtitle: 'Harvest Seasons & Investor Forums',
      desc: 'Date & olive festivals and live investor showcase meetings in Siwa.',
      badge: 'Events',
    },
    media_content: {
      title: 'Media, Content & Digital Marketing',
      subtitle: 'Media Partnership with siwify.com',
      desc: 'Drone/video documentation, ad campaigns, and content distribution for listings.',
      badge: 'Media',
    },
    services_professional: {
      title: 'Professional & Business Services',
      subtitle: 'Legal Licensing & Engineering',
      desc: 'Legal licensing support, contracts, valuation, and solar irrigation systems.',
      badge: 'Pro',
    },
  },
  nl: {
    agriculture_industry: {
      title: 'Landbouw, Natuurlijke Hulpbronnen & Productie',
      subtitle: 'Kernfocus — Zaden, Bodem & Water',
      desc: 'Geïntegreerd agrarisch en industrieel ecosysteem in Siwa van bodem- en wateronderzoek tot verwerking en export.',
      badge: 'Kern',
    },
    investment_parent: {
      title: 'Investeringen & Kapitaalontwikkeling',
      subtitle: 'Dealstructurering & Waardecreatie',
      desc: 'Landbouwgrond omzetten in rendabele bezittingen die vastgoed, goud en deposito’s op termijn overtreffen.',
      badge: 'Investeren',
    },
    real_estate: {
      title: 'Vastgoed & Projectontwikkeling',
      subtitle: 'Grond, Magazijnen & Commerciële Ruimte',
      desc: 'Commerciële units, logistieke opslag en woonprojecten ter ondersteuning van investeringen in de oase.',
      badge: 'Partner',
    },
    logistics: {
      title: 'Logistiek & Transport',
      subtitle: 'Boerderijen Verbinden met Markten & Havens',
      desc: 'Transport voor oogst, machines en 4x4 terreinritten voor bezichtigingen in de Siwa-oase.',
      badge: 'Logistiek',
    },
    accommodation: {
      title: 'Accommodatie & Eco-Lodges',
      subtitle: 'Agrarisch Eco-Toerisme',
      desc: 'Traditionele kershef eco-lodges, woestijnkampen en gastenverblijven voor investeerders en bezoekers.',
      badge: 'Toerisme',
    },
    food: {
      title: 'Eten & Drinken',
      subtitle: 'Van Boerderij tot Tafel',
      desc: 'Traditionele Siwa-keukens en cafés met lokale biologische olijven, dadels en kruiden.',
      badge: 'Horeca',
    },
    adventure: {
      title: 'Reizen & Excursies',
      subtitle: 'Ontdek de Oase & Zandzee',
      desc: '4x4 woestijnsafari’s, zoutmeren en georganiseerde veldbezoeken in Siwa.',
      badge: 'Tours',
    },
    wellness: {
      title: 'Gezondheid & Wellness',
      subtitle: 'Therapeutisch Toerisme in Siwa',
      desc: 'Wereldberoemde zandbaden, zoutgrotten en natuurlijke warmwaterbronnen.',
      badge: 'Wellness',
    },
    retreats: {
      title: 'Retraites & Herstel',
      subtitle: 'Wellness & Eco-Boerderij Verblijven',
      desc: 'Rustgevende retraites tussen palm- en olijfgaarden, ver van de drukte.',
      badge: 'Retraites',
    },
    crafts: {
      title: 'Handel & Ambachten',
      subtitle: 'Siwa-producten & Ambachtelijke Export',
      desc: 'Ondersteuning van traditionele Siwa-ambachten, palmvlechtwerk en steenzoutproducten.',
      badge: 'Handel',
    },
    arts_culture: {
      title: 'Kunst, Cultuur & Erfgoed',
      subtitle: 'Shali-erfgoed, Tempels & Natuur',
      desc: 'Historische rondleidingen, vogelspotten en culturele activiteiten in de oase.',
      badge: 'Erfgoed',
    },
    education_research: {
      title: 'Onderwijs, Onderzoek & Veldstudies',
      subtitle: 'Bodem-, Water- & Gewasonderzoek',
      desc: 'Wetenschappelijke veldstudies om opbrengst en waterefficiëntie te verbeteren.',
      badge: 'Onderzoek',
    },
    events_entertainment: {
      title: 'Evenementen & Festivals',
      subtitle: 'Oogstseizoenen & Investeerdersforums',
      desc: 'Dadel- en olijvenfestivals en bijeenkomsten voor investeerders in Siwa.',
      badge: 'Events',
    },
    media_content: {
      title: 'Media, Content & Digitale Marketing',
      subtitle: 'Mediapartnerschap met siwify.com',
      desc: 'Drone- en videodocumentatie, advertentiecampagnes en contentdistributie.',
      badge: 'Media',
    },
    services_professional: {
      title: 'Professionele & Zakelijke Diensten',
      subtitle: 'Juridische Vergunningen & Techniek',
      desc: 'Juridische ondersteuning, contracten, taxaties en zonne-irrigatiesystemen.',
      badge: 'Pro',
    },
  },
};

export function getLocalizedSectors(lang: FarmawiLang): FarmawiServiceCategory[] {
  if (lang === 'ar') return FARMAWI_MENU_CATEGORIES;
  const map = SECTOR_TRANSLATIONS[lang];
  return FARMAWI_MENU_CATEGORIES.map((cat) => {
    const tr = map[cat.id];
    return tr ? { ...cat, ...tr } : cat;
  });
}
