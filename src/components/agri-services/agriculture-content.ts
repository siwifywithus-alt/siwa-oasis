import type { Language } from './types';

export type LocalizedText = Record<Language, string>;

export interface Sector {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  services: LocalizedText[];
}

export const AGRICULTURE_SECTORS: Sector[] = [
  {
    id: 'farmland',
    title: { ar: 'الأراضي والمزارع الزراعية', en: 'Agricultural Land & Farms', nl: 'Landbouwgrond en boerderijen' },
    description: { ar: 'أراضٍ ومزارع في سيوة مخصصة للإنتاج والاستصلاح الزراعي.', en: 'Siwa land and farms dedicated to agricultural production and reclamation.', nl: 'Grond en boerderijen in Siwa voor landbouwproductie en ontginning.' },
    services: [
      { ar: 'معاينة الموقع والحدود', en: 'Site and boundary inspection', nl: 'Inspectie van locatie en grenzen' },
      { ar: 'تقييم الوصول والمرافق الزراعية', en: 'Access and agricultural infrastructure assessment', nl: 'Beoordeling van toegang en landbouwinfrastructuur' },
      { ar: 'عرض المزارع والأراضي الزراعية', en: 'Agricultural farm and land listings', nl: 'Aanbod van landbouwgrond en boerderijen' },
    ],
  },
  {
    id: 'soil-water',
    title: { ar: 'التربة والمياه والآبار', en: 'Soil, Water & Wells', nl: 'Bodem, water en bronnen' },
    description: { ar: 'فحوص التربة والملوحة ومصادر المياه لتحديد أسلوب الزراعة والري المناسب.', en: 'Soil, salinity, and water-source assessment to guide crop and irrigation planning.', nl: 'Onderzoek van bodem, zoutgehalte en waterbronnen voor teelt- en irrigatieplanning.' },
    services: [
      { ar: 'تحليل التربة وملوحتها', en: 'Soil and salinity analysis', nl: 'Bodem- en zoutgehalteanalyse' },
      { ar: 'تقييم جودة المياه وتصرف البئر', en: 'Water quality and well-yield assessment', nl: 'Beoordeling van waterkwaliteit en bronopbrengst' },
      { ar: 'اختيار المحاصيل وفق نتائج الفحص', en: 'Crop selection based on test results', nl: 'Gewaskeuze op basis van testresultaten' },
    ],
  },
  {
    id: 'irrigation',
    title: { ar: 'الري وشبكات المياه', en: 'Irrigation & Water Networks', nl: 'Irrigatie en waternetwerken' },
    description: { ar: 'تصميم وتطوير شبكات ري مناسبة للمحاصيل والتربة ومصادر المياه.', en: 'Design and improvement of irrigation networks suited to crops, soil, and water sources.', nl: 'Ontwerp en verbetering van irrigatienetwerken voor gewassen, bodem en waterbronnen.' },
    services: [
      { ar: 'شبكات الري بالتنقيط والرش', en: 'Drip and sprinkler irrigation', nl: 'Druppel- en sprinklerirrigatie' },
      { ar: 'تصميم خطوط النقل والتوزيع', en: 'Water conveyance and distribution design', nl: 'Ontwerp van watertransport en -verdeling' },
      { ar: 'صيانة الشبكات وترشيد الاستهلاك', en: 'Network maintenance and water efficiency', nl: 'Netwerkonderhoud en waterefficiëntie' },
    ],
  },
  {
    id: 'solar-pumping',
    title: { ar: 'الطاقة الشمسية وطلمبات المياه', en: 'Solar Energy & Water Pumps', nl: 'Zonne-energie en waterpompen' },
    description: { ar: 'حلول طاقة وضخ للمزارع والآبار وأنظمة الري الزراعي.', en: 'Solar power and pumping solutions for farms, wells, and irrigation systems.', nl: 'Zonne-energie en pompinstallaties voor boerderijen, bronnen en irrigatie.' },
    services: [
      { ar: 'تصميم محطات ضخ بالطاقة الشمسية', en: 'Solar-powered pumping stations', nl: 'Pompstations op zonne-energie' },
      { ar: 'اختيار الطلمبات ومكونات التشغيل', en: 'Pump and operating-equipment selection', nl: 'Keuze van pompen en bedrijfsapparatuur' },
      { ar: 'صيانة أنظمة الطاقة والضخ', en: 'Solar and pumping-system maintenance', nl: 'Onderhoud van zonne- en pompsystemen' },
    ],
  },
  {
    id: 'crops-seedlings',
    title: { ar: 'المحاصيل والبذور والشتلات', en: 'Crops, Seeds & Seedlings', nl: 'Gewassen, zaden en zaailingen' },
    description: { ar: 'تخطيط زراعة الزيتون والنخيل والنباتات الطبية واختيار المدخلات المناسبة.', en: 'Planning olives, palms, and medicinal plants with suitable seeds and inputs.', nl: 'Planning van olijven, palmen en kruiden met geschikte zaden en middelen.' },
    services: [
      { ar: 'اختيار المحاصيل وخطة الزراعة', en: 'Crop selection and planting plans', nl: 'Gewaskeuze en beplantingsplannen' },
      { ar: 'توفير البذور والشتلات الزراعية', en: 'Agricultural seeds and seedlings', nl: 'Landbouwzaden en zaailingen' },
      { ar: 'برامج التسميد والعناية بالمحاصيل', en: 'Fertilization and crop-care programs', nl: 'Bemestings- en gewasverzorgingsprogramma’s' },
    ],
  },
  {
    id: 'farm-development',
    title: { ar: 'استصلاح وتجهيز المزارع', en: 'Farm Reclamation & Preparation', nl: 'Ontginning en inrichting van boerderijen' },
    description: { ar: 'تجهيز الأراضي الزراعية والبنية الأساسية وخطط بدء التشغيل.', en: 'Prepare farmland, agricultural infrastructure, and operational start-up plans.', nl: 'Maak landbouwgrond en infrastructuur klaar voor de start van de bedrijfsvoering.' },
    services: [
      { ar: 'تسوية وتجهيز الأرض الزراعية', en: 'Agricultural land grading and preparation', nl: 'Egalisatie en voorbereiding van landbouwgrond' },
      { ar: 'تخطيط مصدات الرياح وممرات الخدمة', en: 'Windbreak and farm-access planning', nl: 'Planning van windschermen en toegangspaden' },
      { ar: 'خطة مراحل الاستصلاح والتشغيل', en: 'Phased reclamation and operating plans', nl: 'Gefaseerde ontginning en bedrijfsplannen' },
    ],
  },
  {
    id: 'farm-operations',
    title: { ar: 'إدارة وتشغيل المزارع', en: 'Farm Management & Operations', nl: 'Boerderijbeheer en exploitatie' },
    description: { ar: 'متابعة الري والتسميد والعمالة ومواعيد الخدمة الزراعية.', en: 'Coordinate irrigation, fertilization, labor, and seasonal farm operations.', nl: 'Coördineer irrigatie, bemesting, arbeid en seizoensgebonden werkzaamheden.' },
    services: [
      { ar: 'خطط تشغيل ومتابعة دورية', en: 'Operating plans and periodic follow-up', nl: 'Bedrijfsplannen en periodieke opvolging' },
      { ar: 'إدارة العمالة والمعدات الزراعية', en: 'Agricultural labor and equipment management', nl: 'Beheer van landbouwarbeid en materieel' },
      { ar: 'إشراف فني وتقارير للمزرعة', en: 'Technical supervision and farm reports', nl: 'Technisch toezicht en boerderijrapporten' },
    ],
  },
  {
    id: 'harvest',
    title: { ar: 'الحصاد والتعبئة والتسويق الزراعي', en: 'Harvest, Processing & Crop Marketing', nl: 'Oogst, verwerking en afzet' },
    description: { ar: 'إدارة الحصاد والتخزين والتعبئة وتسويق المنتجات الزراعية.', en: 'Manage harvest, storage, packaging, and marketing of agricultural produce.', nl: 'Beheer oogst, opslag, verpakking en afzet van landbouwproducten.' },
    services: [
      { ar: 'تنظيم الحصاد والتخزين', en: 'Harvest and storage planning', nl: 'Planning van oogst en opslag' },
      { ar: 'تجهيز وتعبئة الزيتون والتمور', en: 'Olive and date processing and packaging', nl: 'Verwerking en verpakking van olijven en dadels' },
      { ar: 'تسويق المحاصيل الزراعية', en: 'Agricultural crop marketing', nl: 'Afzet van landbouwgewassen' },
    ],
  },
];

export interface AdvisoryService {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  items: LocalizedText[];
}

export const AGRICULTURE_ADVISORY_SERVICES: AdvisoryService[] = [
  {
    id: 'soil-water',
    title: { ar: 'فحص التربة والمياه واختيار المحصول', en: 'Soil, Water & Crop Assessment', nl: 'Bodem-, water- en gewasbeoordeling' },
    description: { ar: 'تقييم ميداني قبل بدء الزراعة أو تطوير المزرعة.', en: 'Field assessment before planting or farm development.', nl: 'Veldbeoordeling vóór aanplant of ontwikkeling van de boerderij.' },
    items: [
      { ar: 'تحليل الملوحة وخواص التربة', en: 'Soil properties and salinity analysis', nl: 'Analyse van bodemeigenschappen en zoutgehalte' },
      { ar: 'تقييم المياه والبئر ومصدر الري', en: 'Water, well, and irrigation-source assessment', nl: 'Beoordeling van water, bron en irrigatievoorziening' },
      { ar: 'توصية بالمحاصيل المناسبة', en: 'Recommendations for suitable crops', nl: 'Aanbevelingen voor geschikte gewassen' },
    ],
  },
  {
    id: 'irrigation-design',
    title: { ar: 'تصميم وتركيب شبكات الري', en: 'Irrigation Network Design & Installation', nl: 'Ontwerp en installatie van irrigatienetwerken' },
    description: { ar: 'تخطيط شبكة الري وفق مساحة المزرعة والمحاصيل ومصدر المياه.', en: 'Plan an irrigation network for the farm area, crops, and water source.', nl: 'Plan een irrigatienetwerk op basis van oppervlakte, gewassen en waterbron.' },
    items: [
      { ar: 'ري بالتنقيط أو الرش', en: 'Drip or sprinkler irrigation', nl: 'Druppel- of sprinklerirrigatie' },
      { ar: 'حساب خطوط النقل والتوزيع', en: 'Conveyance and distribution layout', nl: 'Indeling van transport- en distributieleidingen' },
      { ar: 'اختبار التشغيل والصيانة', en: 'Commissioning and maintenance', nl: 'Inbedrijfstelling en onderhoud' },
    ],
  },
  {
    id: 'solar-pumping',
    title: { ar: 'الطاقة الشمسية وضخ المياه', en: 'Solar Energy & Water Pumping', nl: 'Zonne-energie en waterpompen' },
    description: { ar: 'حلول تشغيل للمضخات والآبار الزراعية بالطاقة المناسبة.', en: 'Power solutions for agricultural wells and pumps.', nl: 'Energieoplossingen voor landbouwbronnen en pompen.' },
    items: [
      { ar: 'تحديد احتياج الضخ والتشغيل', en: 'Define pumping and operating requirements', nl: 'Bepaal pomp- en bedrijfsbehoeften' },
      { ar: 'اختيار المضخة ومكونات الطاقة الشمسية', en: 'Select pumps and solar components', nl: 'Selecteer pompen en zonnecomponenten' },
      { ar: 'خطة صيانة لمنظومة الضخ', en: 'Pumping-system maintenance plan', nl: 'Onderhoudsplan voor het pompsysteem' },
    ],
  },
  {
    id: 'farm-setup',
    title: { ar: 'استصلاح وتجهيز وتشغيل المزرعة', en: 'Farm Reclamation & Start-up', nl: 'Ontginning en opstart van de boerderij' },
    description: { ar: 'مراحل عملية لتجهيز الأرض وبدء الإنتاج الزراعي.', en: 'Practical phases to prepare land and start agricultural production.', nl: 'Praktische fasen om grond voor te bereiden en landbouwproductie te starten.' },
    items: [
      { ar: 'تجهيز الأرض وممرات الخدمة', en: 'Land preparation and farm access', nl: 'Grondbewerking en toegangspaden' },
      { ar: 'خطة زراعة وتسميد وري', en: 'Planting, fertilization, and irrigation plan', nl: 'Plan voor aanplant, bemesting en irrigatie' },
      { ar: 'متابعة فنية لمراحل التشغيل', en: 'Technical follow-up during start-up', nl: 'Technische opvolging tijdens de opstart' },
    ],
  },
  {
    id: 'farm-management',
    title: { ar: 'إدارة المحاصيل والحصاد', en: 'Crop & Harvest Management', nl: 'Gewas- en oogstbeheer' },
    description: { ar: 'متابعة العمليات الزراعية من خدمة المحصول حتى الحصاد والتسويق.', en: 'Coordinate crop care through harvest and agricultural marketing.', nl: 'Coördineer gewasverzorging, oogst en afzet.' },
    items: [
      { ar: 'تنظيم العمالة والخدمات الزراعية', en: 'Coordinate labor and farm operations', nl: 'Coördineer arbeid en boerderijwerkzaamheden' },
      { ar: 'متابعة جودة المحصول ومواعيد الحصاد', en: 'Monitor crop quality and harvest timing', nl: 'Volg gewaskwaliteit en oogstmomenten' },
      { ar: 'التخزين والتعبئة والتسويق', en: 'Storage, packaging, and marketing', nl: 'Opslag, verpakking en afzet' },
    ],
  },
];
