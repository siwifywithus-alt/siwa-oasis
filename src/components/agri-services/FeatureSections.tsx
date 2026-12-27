import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AGRICULTURE_ADVISORY_SERVICES as ADVISORY_SERVICES, AGRICULTURE_SECTORS } from './agriculture-content';
import { apiRequest, type Language } from './types';
import { brandLabel } from './brand';

const TEXT: Record<Language, Record<string, string>> = {
  ar: {
    simulator: 'محاكي الاستثمار الزراعي',
    planningTools: 'أدوات تخطيط المشروع',
    simulatorLead: 'قدّر تطور قيمة الأرض الزراعية وعائد المحاصيل في سيناريوهات زمنية مختلفة.',
    capital: 'رأس المال الاستثماري (ج.م)',
    years: 'الأفق الزمني',
    scenario: 'سيناريو السوق',
    stable: 'نمو مستقر للسوق',
    inflation: 'تضخم مرتفع وتقلب العملة',
    valueAdded: 'قيمة مضافة وتصنيع وطاقة شمسية',
    crop: 'النشاط الزراعي',
    olives: 'زيتون ونخيل سيوة',
    herbs: 'نباتات طبية وعطرية',
    integrated: 'استصلاح متكامل وطاقة شمسية',
    estimated: 'القيمة التقديرية بعد',
    realValue: 'القيمة الحقيقية بعد التضخم:',
    landProjection: 'قيمة الأرض الزراعية',
    cropProjection: 'عائد المحاصيل التراكمي',
    totalProjection: 'إجمالي القيمة الزراعية',
    requestStudy: 'اطلب دراسة جدوى واستشارة',
    estimateNotice: 'تقديرات افتراضية للتوعية فقط، وليست ضمانًا للعائد أو نصيحة استثمارية.',
    scenarioDetails: 'الافتراضات المستخدمة في هذا السيناريو',
    inflationRate: 'معدل التضخم السنوي الافتراضي',
    landGrowthRate: 'معدل نمو قيمة الأرض الافتراضي',
    cropYieldRate: 'معامل إنتاج المحصول الافتراضي',
    currentSimulatorNotice: 'هذه نسب ثابتة توضيحية وليست بيانات محلية موثقة؛ ولا تشمل تكاليف المشروع أو مخاطره.',
    sectors: 'الزراعة والري',
    sectorLead: 'خدمات متخصصة في الأراضي الزراعية والتربة والمياه والري والطاقة وتشغيل المزارع.',
    sectorSearch: 'ابحث في القطاعات والخدمات',
    backServices: 'كل الخدمات',
    openService: 'اكتشف الخدمة',
    requestService: 'اطلب هذه الخدمة',
    serviceIncludes: 'الخدمات التي نقدمها',
    serviceApproach: 'كيف نعمل',
    serviceStepOne: 'نفهم احتياجك',
    serviceStepOneDetail: 'نبدأ بمراجعة أهداف المشروع والموقع والموارد المتاحة.',
    serviceStepTwo: 'نقيّم ونخطط',
    serviceStepTwoDetail: 'نحدد المتطلبات ونعد تصورًا عمليًا مناسبًا لظروف الموقع.',
    serviceStepThree: 'ننفذ ونتابع',
    serviceStepThreeDetail: 'نساندك في الخطوات التالية ونوضح نطاق العمل والتوصيات.',
    previousSlide: 'الشريحة السابقة',
    nextSlide: 'الشريحة التالية',
    serviceSlide: 'تفصيل الخدمة',
    carouselOrderLoadError: 'تعذر تحميل ترتيب تفاصيل الخدمة.',
    unitPhoto: 'صورة',
    advisory: 'الخدمات الاستشارية الزراعية المتكاملة',
    advisoryLead: 'من فحص الأرض إلى التطوير والتشغيل وتسويق المحصول.',
    chooseServices: 'اختر خدمة واحدة أو أكثر',
    name: 'الاسم الكامل',
    contact: 'رقم واتساب أو البريد الإلكتروني',
    location: 'الموقع في سيوة',
    area: 'المساحة التقديرية',
    linkedUnit: 'كود الوحدة (اختياري)',
    requirements: 'المتطلبات والتفاصيل',
    submitAdvisory: 'تسجيل الطلب الاستشاري',
    sending: 'جارٍ الإرسال…',
    contractLibrary: 'عقود الوساطة والاتفاقيات',
    contractLead: 'نماذج متعددة للاطلاع والتحميل وطلب التعاقد.',
    selected: 'العقد المختار',
    selectContract: 'اختيار العقد',
    terms: 'الشروط والبنود',
    hideTerms: 'إخفاء الشروط',
    showTerms: 'عرض الشروط',
    download: 'تحميل نموذج العقد',
    contractEntry: 'تسجيل وحدة وطلب عقد وساطة',
    owner: 'اسم المالك أو المفوض',
    legal: 'الحالة القانونية',
    greenContract: 'عقد أخضر / مسجل',
    underLicensing: 'ملف تقنين جاري',
    stablePossession: 'حيازة مستقرة',
    rate: 'نسبة العمولة (%)',
    dealValue: 'القيمة التقديرية (ج.م)',
    customTerms: 'شروط إضافية أو وصف الوحدة',
    agree: 'أقرّ باطلاعي على الشروط وأطلب مراجعة الاتفاق قبل التوقيع.',
    submitContract: 'إرسال طلب تسجيل الوحدة والعقد',
    contractDisclaimer: 'النموذج للمعاينة الأولية فقط. لا يصبح الاتفاق نافذًا قبل المراجعة والتوقيع من الأطراف.',
    search: 'بحث بالاسم أو المنطقة',
    land: 'طبيعة الأرض',
    allLand: 'كل طبائع الأرض',
    farm: 'مزرعة قائمة',
    space: 'أرض فضاء',
    sandy: 'رملية',
    sabkha: 'سبخة',
    mixed: 'مختلطة',
    legalFilter: 'الموقف القانوني',
    allLegal: 'كل المواقف القانونية',
    licensed: 'مقننة',
    underLegal: 'تحت التقنين',
    blueContract: 'عقد أزرق',
    freehold: 'تمليك',
    offer: 'نمط العرض',
    allOffers: 'كل أنماط العرض',
    managed: 'وساطة محمية (OTK)',
    subscription: 'عرض مباشر باشتراك',
    verifiedOnly: 'المُرشّح والموثق فقط',
    reset: 'إعادة تعيين الفلاتر',
    assets: 'إجمالي الأصول',
    verified: 'مُرشّح وموثق',
    direct: 'عرض مباشر',
    brokerage: 'وساطة OTK',
    share: 'مشاركة',
    openMenu: 'القائمة',
    closeMenu: 'إغلاق القائمة',
    copyLink: 'نسخ الرابط',
    shareCopied: 'تم نسخ الرابط',
    shareError: 'تعذر نسخ الرابط',
    requestSent: 'تم استلام طلبك. رقم المتابعة:',
    empty: 'لا توجد نتائج مطابقة.',
  },
  en: {
    simulator: 'Agricultural investment simulator',
    planningTools: 'Project planning tools',
    simulatorLead: 'Estimate agricultural land value and crop yield across different time scenarios.',
    capital: 'Investment capital (EGP)',
    years: 'Time horizon',
    scenario: 'Market scenario',
    stable: 'Stable market growth',
    inflation: 'High inflation and currency volatility',
    valueAdded: 'Value-added processing and solar energy',
    crop: 'Agricultural activity',
    olives: 'Siwa olives and palms',
    herbs: 'Medicinal and aromatic plants',
    integrated: 'Integrated reclamation and solar energy',
    estimated: 'Illustrative value after',
    realValue: 'Inflation-adjusted value:',
    landProjection: 'Agricultural land value',
    cropProjection: 'Cumulative crop yield',
    totalProjection: 'Total agricultural value',
    requestStudy: 'Request a feasibility study',
    estimateNotice: 'Illustrative estimates only; not a return guarantee or investment advice.',
    scenarioDetails: 'Assumptions used in this scenario',
    inflationRate: 'Illustrative annual inflation rate',
    landGrowthRate: 'Illustrative land-value growth rate',
    cropYieldRate: 'Illustrative crop-yield factor',
    currentSimulatorNotice: 'These fixed rates are illustrative, not verified local market data; project costs and risks are excluded.',
    sectors: 'Agriculture & irrigation',
    sectorLead: 'Specialist services for farmland, soil, water, irrigation, solar power, and farm operations.',
    sectorSearch: 'Search sectors and services',
    backServices: 'All services',
    openService: 'Explore service',
    requestService: 'Request this service',
    serviceIncludes: 'What this service includes',
    serviceApproach: 'How we work',
    serviceStepOne: 'Understand your needs',
    serviceStepOneDetail: 'We start by reviewing your project goals, location, and available resources.',
    serviceStepTwo: 'Assess and plan',
    serviceStepTwoDetail: 'We identify requirements and prepare a practical plan for the site.',
    serviceStepThree: 'Deliver and follow up',
    serviceStepThreeDetail: 'We support the next steps and clarify the scope and recommendations.',
    previousSlide: 'Previous slide',
    nextSlide: 'Next slide',
    serviceSlide: 'Service detail',
    carouselOrderLoadError: 'Could not load the service slide order.',
    unitPhoto: 'Photo',
    advisory: 'Integrated agricultural advisory services',
    advisoryLead: 'From land inspection through development, operations, and crop marketing.',
    chooseServices: 'Select one or more services',
    name: 'Full name',
    contact: 'WhatsApp or email',
    location: 'Location in Siwa',
    area: 'Approximate area',
    linkedUnit: 'Listing code (optional)',
    requirements: 'Requirements and details',
    submitAdvisory: 'Submit advisory request',
    sending: 'Sending…',
    contractLibrary: 'Brokerage contracts and agreements',
    contractLead: 'Review and download a template, then request a contract.',
    selected: 'Selected contract',
    selectContract: 'Select contract',
    terms: 'Terms and clauses',
    hideTerms: 'Hide terms',
    showTerms: 'View terms',
    download: 'Download contract template',
    contractEntry: 'Register a unit and request a brokerage contract',
    owner: 'Owner or representative name',
    legal: 'Legal status',
    greenContract: 'Registered / green contract',
    underLicensing: 'Under regularization',
    stablePossession: 'Stable possession',
    rate: 'Commission rate (%)',
    dealValue: 'Estimated value (EGP)',
    customTerms: 'Additional terms or unit description',
    agree: 'I have reviewed the terms and request review of the agreement before signing.',
    submitContract: 'Submit unit and contract request',
    contractDisclaimer: 'For preliminary review only. No agreement is effective until reviewed and signed by the parties.',
    search: 'Search by title or location',
    land: 'Land type',
    allLand: 'All land types',
    farm: 'Established farm',
    space: 'Open land',
    sandy: 'Sandy',
    sabkha: 'Sabkha',
    mixed: 'Mixed',
    legalFilter: 'Legal status',
    allLegal: 'All legal statuses',
    licensed: 'Regularized',
    underLegal: 'Under regularization',
    blueContract: 'Blue contract',
    freehold: 'Freehold',
    offer: 'Offer type',
    allOffers: 'All offer types',
    managed: 'Managed brokerage (OTK)',
    subscription: 'Direct subscription listing',
    verifiedOnly: 'Verified recommendations only',
    reset: 'Reset filters',
    assets: 'Total assets',
    verified: 'Verified recommendations',
    direct: 'Direct listings',
    brokerage: 'OTK brokerage',
    share: 'Share',
    openMenu: 'Menu',
    closeMenu: 'Close menu',
    copyLink: 'Copy link',
    shareCopied: 'Link copied',
    shareError: 'Could not copy the link',
    requestSent: 'Request received. Reference:',
    empty: 'No matching listings.',
  },
  nl: {
    simulator: 'Landbouwinvesteringssimulator',
    planningTools: 'Projectplanningstools',
    simulatorLead: 'Schat de waarde van landbouwgrond en gewasopbrengsten in verschillende tijdscenario’s.',
    capital: 'Investeringskapitaal (EGP)',
    years: 'Tijdshorizon',
    scenario: 'Marktscenario',
    stable: 'Stabiele marktgroei',
    inflation: 'Hoge inflatie en valutaschommelingen',
    valueAdded: 'Verwerking met toegevoegde waarde en zonne-energie',
    crop: 'Landbouwactiviteit',
    olives: 'Siwa-olijven en palmen',
    herbs: 'Geneeskrachtige en aromatische planten',
    integrated: 'Geïntegreerde ontginning en zonne-energie',
    estimated: 'Indicatieve waarde na',
    realValue: 'Waarde gecorrigeerd voor inflatie:',
    landProjection: 'Waarde van landbouwgrond',
    cropProjection: 'Cumulatieve gewasopbrengst',
    totalProjection: 'Totale landbouwwaarde',
    requestStudy: 'Vraag een haalbaarheidsstudie aan',
    estimateNotice: 'Indicatieve schattingen; geen garantie op rendement of beleggingsadvies.',
    scenarioDetails: 'Aannames in dit scenario',
    inflationRate: 'Indicatieve jaarlijkse inflatie',
    landGrowthRate: 'Indicatieve groei van de grondwaarde',
    cropYieldRate: 'Indicatieve gewasopbrengstfactor',
    currentSimulatorNotice: 'Deze vaste percentages zijn indicatief en geen geverifieerde lokale marktgegevens; projectkosten en risico’s ontbreken.',
    sectors: 'Landbouw en irrigatie',
    sectorLead: 'Gespecialiseerde diensten voor landbouwgrond, bodem, water, irrigatie, zonne-energie en beheer.',
    sectorSearch: 'Zoek sectoren en diensten',
    backServices: 'Alle diensten',
    openService: 'Ontdek de dienst',
    requestService: 'Vraag deze dienst aan',
    serviceIncludes: 'Wat deze dienst omvat',
    serviceApproach: 'Onze werkwijze',
    serviceStepOne: 'Uw behoeften begrijpen',
    serviceStepOneDetail: 'We bekijken eerst uw projectdoelen, locatie en beschikbare middelen.',
    serviceStepTwo: 'Beoordelen en plannen',
    serviceStepTwoDetail: 'We bepalen de vereisten en maken een praktisch plan voor de locatie.',
    serviceStepThree: 'Uitvoeren en opvolgen',
    serviceStepThreeDetail: 'We ondersteunen de vervolgstappen en verduidelijken de aanbevelingen.',
    previousSlide: 'Vorige dia',
    nextSlide: 'Volgende dia',
    serviceSlide: 'Dienstonderdeel',
    carouselOrderLoadError: 'De volgorde van de servicedia’s kon niet worden geladen.',
    unitPhoto: 'Foto',
    advisory: 'Geïntegreerde landbouwadviesdiensten',
    advisoryLead: 'Van terreininspectie tot ontwikkeling, beheer en afzet van oogst.',
    chooseServices: 'Kies één of meer diensten',
    name: 'Volledige naam',
    contact: 'WhatsApp of e-mail',
    location: 'Locatie in Siwa',
    area: 'Geschatte oppervlakte',
    linkedUnit: 'Perceelcode (optioneel)',
    requirements: 'Wensen en details',
    submitAdvisory: 'Adviesaanvraag indienen',
    sending: 'Verzenden…',
    contractLibrary: 'Bemiddelingscontracten en overeenkomsten',
    contractLead: 'Bekijk en download een model en vraag daarna een contract aan.',
    selected: 'Geselecteerd contract',
    selectContract: 'Contract kiezen',
    terms: 'Voorwaarden en clausules',
    hideTerms: 'Voorwaarden verbergen',
    showTerms: 'Voorwaarden bekijken',
    download: 'Contractmodel downloaden',
    contractEntry: 'Perceel registreren en contract aanvragen',
    owner: 'Naam eigenaar of vertegenwoordiger',
    legal: 'Juridische status',
    greenContract: 'Geregistreerd / groen contract',
    underLicensing: 'In legalisatie',
    stablePossession: 'Stabiel bezit',
    rate: 'Commissiepercentage (%)',
    dealValue: 'Geschatte waarde (EGP)',
    customTerms: 'Aanvullende voorwaarden of perceelbeschrijving',
    agree: 'Ik heb de voorwaarden gelezen en vraag om beoordeling vóór ondertekening.',
    submitContract: 'Perceel- en contractaanvraag indienen',
    contractDisclaimer: 'Alleen voor eerste beoordeling. De overeenkomst geldt pas na controle en ondertekening.',
    search: 'Zoek op titel of locatie',
    land: 'Grondtype',
    allLand: 'Alle grondtypen',
    farm: 'Bestaande boerderij',
    space: 'Open grond',
    sandy: 'Zandgrond',
    sabkha: 'Sabkha',
    mixed: 'Gemengd',
    legalFilter: 'Juridische status',
    allLegal: 'Alle juridische statussen',
    licensed: 'Geregulariseerd',
    underLegal: 'In legalisatie',
    blueContract: 'Blauw contract',
    freehold: 'Eigen grond',
    offer: 'Aanbodtype',
    allOffers: 'Alle aanbodtypen',
    managed: 'Beheerde bemiddeling (OTK)',
    subscription: 'Directe aanbieding',
    verifiedOnly: 'Alleen geverifieerde aanbevelingen',
    reset: 'Filters wissen',
    assets: 'Totaal activa',
    verified: 'Geverifieerde aanbevelingen',
    direct: 'Direct aanbod',
    brokerage: 'OTK-bemiddeling',
    share: 'Delen',
    openMenu: 'Menu',
    closeMenu: 'Menu sluiten',
    copyLink: 'Link kopiëren',
    shareCopied: 'Link gekopieerd',
    shareError: 'Link kon niet worden gekopieerd',
    requestSent: 'Aanvraag ontvangen. Referentie:',
    empty: 'Geen overeenkomende percelen.',
  },
};

export function featureText(language: Language, key: string): string {
  return TEXT[language][key] || TEXT.en[key] || key;
}

const text = featureText;

type Scenario = 'stable' | 'inflation' | 'value_added';
type Crop = 'olives' | 'herbs' | 'integrated';

const SCENARIOS: Record<Scenario, { inflation: number; agriGrowth: number; agriYield: number }> = {
  stable: { inflation: 0.12, agriGrowth: 0.16, agriYield: 0.14 },
  inflation: { inflation: 0.24, agriGrowth: 0.27, agriYield: 0.18 },
  value_added: { inflation: 0.16, agriGrowth: 0.22, agriYield: 0.24 },
};

const CROP_BOOST: Record<Crop, number> = { olives: 1, herbs: 1.18, integrated: 1.12 };

export function InvestmentSimulator({ language, onRequest }: { language: Language; onRequest: (summary: string) => void }) {
  const [capital, setCapital] = useState(2_500_000);
  const [years, setYears] = useState(5);
  const [scenario, setScenario] = useState<Scenario>('value_added');
  const [crop, setCrop] = useState<Crop>('olives');
  const cfg = SCENARIOS[scenario];
  const inflationFactor = Math.pow(1 + cfg.inflation, years);
  let cropYield = 0;
  for (let year = 1; year <= years; year += 1) {
    const maturity = year === 1 ? 0.55 : year === 2 ? 0.8 : 1;
    cropYield += capital * cfg.agriYield * CROP_BOOST[crop] * maturity * Math.pow(1 + cfg.inflation * 0.6, year - 1);
  }
  const landValue = Math.round(capital * Math.pow(1 + cfg.agriGrowth, years));
  const harvestValue = Math.round(cropYield);
  const totalValue = landValue + harvestValue;
  const results = [
    { key: 'landProjection', amount: landValue, strong: false },
    { key: 'cropProjection', amount: harvestValue, strong: false },
    { key: 'totalProjection', amount: totalValue, strong: true },
  ];
  const maxAmount = Math.max(...results.map((item) => item.amount), 1);
  const locale = language === 'ar' ? 'ar-EG' : language === 'nl' ? 'nl-NL' : 'en-GB';
  const money = (value: number) => `${value.toLocaleString(locale)} EGP`;

  return (
    <section id="simulator" className="feature-section section-wrap">
      <div className="feature-heading">
        <span className="eyebrow eyebrow-green">{brandLabel(language)} • SIWA</span>
        <h2>{text(language, 'simulator')}</h2>
        <p>{text(language, 'simulatorLead')}</p>
      </div>
      <div className="simulator-layout">
        <div className="simulator-controls">
          <label>{text(language, 'capital')} <strong>{money(capital)}</strong>
            <input type="range" min="500000" max="15000000" step="250000" value={capital} onChange={(event) => setCapital(Number(event.target.value))} />
          </label>
          <label>{text(language, 'years')} <strong>{years}</strong>
            <input type="range" min="1" max="15" step="1" value={years} onChange={(event) => setYears(Number(event.target.value))} />
          </label>
          <label>{text(language, 'scenario')}
            <select value={scenario} onChange={(event) => setScenario(event.target.value as Scenario)}>
              <option value="stable">{text(language, 'stable')}</option>
              <option value="inflation">{text(language, 'inflation')}</option>
              <option value="value_added">{text(language, 'valueAdded')}</option>
            </select>
          </label>
          <label>{text(language, 'crop')}
            <select value={crop} onChange={(event) => setCrop(event.target.value as Crop)}>
              <option value="olives">{text(language, 'olives')}</option>
              <option value="herbs">{text(language, 'herbs')}</option>
              <option value="integrated">{text(language, 'integrated')}</option>
            </select>
          </label>
          <button className="button button-primary" type="button" onClick={() => onRequest(`${text(language, 'simulator')}: ${money(capital)}, ${years} ${text(language, 'years')}, ${text(language, scenario === 'stable' ? 'stable' : scenario === 'inflation' ? 'inflation' : 'valueAdded')}`)}>{text(language, 'requestStudy')}</button>
        </div>
        <div className="simulator-results" aria-live="polite">
          {results.map((item) => (
            <article className={`projection-card ${item.strong ? 'projection-highlight' : ''}`} key={item.key}>
              <div className="projection-title"><strong>{text(language, item.key)}</strong><b>{money(item.amount)}</b></div>
              <div className="projection-bar"><span style={{ width: `${Math.max(7, Math.round(item.amount / maxAmount * 100))}%` }} /></div>
              <small>{text(language, 'realValue')} {money(Math.round(item.amount / inflationFactor))}</small>
            </article>
          ))}
        </div>
      </div>
      <div className="simulator-assumptions">
        <h3>{text(language, 'scenarioDetails')}</h3>
        <dl>
          <div><dt>{text(language, 'inflationRate')}</dt><dd>{(cfg.inflation * 100).toLocaleString(locale, { maximumFractionDigits: 1 })}%</dd></div>
          <div><dt>{text(language, 'landGrowthRate')}</dt><dd>{(cfg.agriGrowth * 100).toLocaleString(locale, { maximumFractionDigits: 1 })}%</dd></div>
          <div><dt>{text(language, 'cropYieldRate')}</dt><dd>{(cfg.agriYield * 100).toLocaleString(locale, { maximumFractionDigits: 1 })}%</dd></div>
        </dl>
        <p>{text(language, 'currentSimulatorNotice')}</p>
      </div>
      <p className="feature-disclaimer">{text(language, 'estimateNotice')}</p>
    </section>
  );
}

export function SectorDirectory({ language }: { language: Language }) {
  const [search, setSearch] = useState('');
  const [carouselOrders, setCarouselOrders] = useState<Record<string, number[]>>({});
  const [carouselOrderError, setCarouselOrderError] = useState('');
  const [activeServiceId, setActiveServiceId] = useState<string | null>(() => (
    window.location.pathname.match(/^\/services\/([a-z0-9-]+)\/?$/)?.[1]
      || window.location.hash.match(/^#service\/([a-z0-9-]+)$/)?.[1]
      || null
  ));
  const [slideIndex, setSlideIndex] = useState(0);
  const activeService = AGRICULTURE_SECTORS.find((sector) => sector.id === activeServiceId);
  const activeServiceOrder = activeService ? carouselOrders[activeService.id] : undefined;
  const serviceOrder = activeService && activeServiceOrder &&
    activeServiceOrder.length === activeService.services.length &&
    new Set(activeServiceOrder).size === activeService.services.length &&
    activeServiceOrder.every((index) => Number.isInteger(index) && index >= 0 && index < activeService.services.length)
    ? activeServiceOrder
    : activeService?.services.map((_, index) => index) || [];

  useEffect(() => {
    let active = true;
    apiRequest<{ orders: Record<string, number[]> }>('/api/service-carousel-orders')
      .then((result) => {
        if (active) setCarouselOrders(result.orders);
      })
      .catch(() => {
        if (active) setCarouselOrderError(text(language, 'carouselOrderLoadError'));
      });
    return () => { active = false; };
  }, [language]);

  useEffect(() => {
    const syncServiceRoute = () => {
      setActiveServiceId(
        window.location.pathname.match(/^\/services\/([a-z0-9-]+)\/?$/)?.[1]
          || window.location.hash.match(/^#service\/([a-z0-9-]+)$/)?.[1]
          || null,
      );
    };
    window.addEventListener('hashchange', syncServiceRoute);
    window.addEventListener('popstate', syncServiceRoute);
    return () => {
      window.removeEventListener('hashchange', syncServiceRoute);
      window.removeEventListener('popstate', syncServiceRoute);
    };
  }, []);

  useEffect(() => {
    setSlideIndex(0);
    if (activeService) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeServiceId]);

  const visible = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return AGRICULTURE_SECTORS;
    return AGRICULTURE_SECTORS.filter((sector) => [
      sector.title[language],
      sector.description[language],
      ...sector.services.map((service) => service[language]),
    ].some((value) => value.toLocaleLowerCase().includes(query)));
  }, [language, search]);

  if (activeService) {
    const currentSlide = activeService.services[serviceOrder[slideIndex]] || activeService.services[serviceOrder[0]];
    const serviceNumber = String(AGRICULTURE_SECTORS.indexOf(activeService) + 1).padStart(2, '0');
    const processSteps = [
      ['serviceStepOne', 'serviceStepOneDetail'],
      ['serviceStepTwo', 'serviceStepTwoDetail'],
      ['serviceStepThree', 'serviceStepThreeDetail'],
    ];

    return (
      <section id="service-detail" className="feature-section service-detail-section">
        <div className="section-wrap">
          <a className="service-back-link" href={`/?lang=${language}#sectors`}>← {text(language, 'backServices')}</a>
          {carouselOrderError && <p className="notice notice-error" role="alert">{carouselOrderError}</p>}
          <div className="service-detail-hero">
            <div className="service-detail-copy">
              <span className="eyebrow eyebrow-green">{brandLabel(language)} • {serviceNumber}</span>
              <h1>{activeService.title[language]}</h1>
              <p>{activeService.description[language]}</p>
              <a className="button button-primary" href={`/?lang=${language}#contact`}>{text(language, 'requestService')} <span aria-hidden="true">↗</span></a>
            </div>
            <div className="service-carousel">
              <div
                className={`service-carousel-art service-art-${activeService.id} service-art-slide-${slideIndex + 1}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${text(language, 'serviceSlide')} ${slideIndex + 1} / ${activeService.services.length}`}
              >
                <span className="service-art-orbit" aria-hidden="true" />
                <span className="service-art-sun" aria-hidden="true" />
                <div className="service-slide-caption">
                  <span>{serviceNumber} / {String(activeService.services.length).padStart(2, '0')}</span>
                  <h2>{currentSlide[language]}</h2>
                  <p>{activeService.description[language]}</p>
                </div>
              </div>
              <div className="service-carousel-controls">
                <button
                  type="button"
                  onClick={() => setSlideIndex((current) => (current + activeService.services.length - 1) % activeService.services.length)}
                  aria-label={text(language, 'previousSlide')}
                >‹</button>
                <div className="service-carousel-dots">
                  {serviceOrder.map((serviceIndex, index) => {
                    const service = activeService.services[serviceIndex];
                    return (
                      <button
                        key={service[language]}
                        type="button"
                        className={index === slideIndex ? 'active' : ''}
                        aria-label={`${text(language, 'serviceSlide')} ${index + 1}`}
                        aria-current={index === slideIndex ? 'step' : undefined}
                        onClick={() => setSlideIndex(index)}
                      />
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setSlideIndex((current) => (current + 1) % activeService.services.length)}
                  aria-label={text(language, 'nextSlide')}
                >›</button>
              </div>
            </div>
          </div>

          <div className="service-detail-grid">
            <article className="service-detail-panel">
              <span className="eyebrow eyebrow-green">{serviceNumber}</span>
              <h2>{text(language, 'serviceIncludes')}</h2>
              <ul className="service-includes-list">
                {serviceOrder.map((serviceIndex) => {
                  const service = activeService.services[serviceIndex];
                  return <li key={service[language]}>{service[language]}</li>;
                })}
              </ul>
            </article>
            <article className="service-detail-panel service-process-panel">
              <span className="eyebrow eyebrow-green">{brandLabel(language)} • SIWA</span>
              <h2>{text(language, 'serviceApproach')}</h2>
              <ol className="service-process-list">
                {processSteps.map(([title, detail], index) => (
                  <li key={title}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <div><strong>{text(language, title)}</strong><p>{text(language, detail)}</p></div>
                  </li>
                ))}
              </ol>
            </article>
          </div>
          <a className="button button-primary service-detail-cta" href={`/?lang=${language}#contact`}>{text(language, 'requestService')} <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    );
  }

  return (
    <section id="sectors" className="feature-section sector-section">
      <div className="section-wrap">
        <div className="feature-heading">
          <span className="eyebrow eyebrow-green">{AGRICULTURE_SECTORS.length} • {brandLabel(language)}</span>
          <h2>{text(language, 'sectors')}</h2>
          <p>{text(language, 'sectorLead')}</p>
        </div>
        <label className="sector-search">{text(language, 'sectorSearch')}<input value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <div className="sector-grid">
          {visible.map((sector) => (
              <article className="sector-card" key={sector.id}>
                <span className="sector-card-index">{String(AGRICULTURE_SECTORS.indexOf(sector) + 1).padStart(2, '0')}</span>
                <h3>{sector.title[language]}</h3>
                <p>{sector.description[language]}</p>
                <ul className="sector-card-preview">{sector.services.map((service) => <li key={service[language]}>{service[language]}</li>)}</ul>
                <a className="text-link sector-card-link" href={`/services/${sector.id}?lang=${language}`}>{text(language, 'openService')} <span aria-hidden="true">↗</span></a>
              </article>
            ))}
        </div>
        {visible.length === 0 && <p className="notice">{text(language, 'empty')}</p>}
      </div>
    </section>
  );
}

export function AdvisoryShowcase({ language, prefill = '' }: { language: Language; prefill?: string }) {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [notes, setNotes] = useState('');
  const labels = TEXT[language];

  useEffect(() => {
    if (prefill) setNotes((current) => current ? `${current}\n${prefill}` : prefill);
  }, [prefill]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setMessage('');
    setError('');
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const selectedTitles = ADVISORY_SERVICES.filter((service) => selectedServices.includes(service.id)).map((service) => service.title[language]);
    const details = [
      selectedTitles.length ? `${labels.chooseServices}: ${selectedTitles.join(', ')}` : '',
      String(form.get('notes') || ''),
    ].filter(Boolean).join('\n').slice(0, 1500);
    try {
      const result = await apiRequest<{ refCode: string }>('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestType: 'advisory',
          ownerName: form.get('ownerName'),
          contact: form.get('contact'),
          location: form.get('location'),
          area: form.get('area'),
          unitSlug: form.get('unitSlug'),
          notes: details,
        }),
      });
      setMessage(`${text(language, 'requestSent')} ${result.refCode}`);
      setNotes('');
      setSelectedServices([]);
      formElement.reset();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : text(language, 'shareError'));
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="advisory" className="feature-section section-wrap">
      <div className="feature-heading">
        <span className="eyebrow eyebrow-green">{text(language, 'advisory')}</span>
        <h2>{text(language, 'advisoryLead')}</h2>
      </div>
      <div className="advisory-grid">
        {ADVISORY_SERVICES.map((service, index) => (
          <article className="advisory-card" key={service.id}>
            <label className="advisory-select">
              <input type="checkbox" checked={selectedServices.includes(service.id)} onChange={(event) => {
                setSelectedServices((current) => event.target.checked ? [...current, service.id] : current.filter((id) => id !== service.id));
              }} />
              <span>{String(index + 1).padStart(2, '0')}</span>
              <strong>{service.title[language]}</strong>
            </label>
            <p>{service.description[language]}</p>
            <ul>{service.items.map((item) => <li key={item[language]}>{item[language]}</li>)}</ul>
          </article>
        ))}
      </div>
      <form className="feature-form" onSubmit={submit}>
        <h3>{text(language, 'chooseServices')}</h3>
        <div className="form-row">
          <label>{text(language, 'name')}<input name="ownerName" minLength={2} maxLength={160} required /></label>
          <label>{text(language, 'contact')}<input name="contact" minLength={5} maxLength={160} required /></label>
        </div>
        <div className="form-row">
          <label>{text(language, 'location')}<input name="location" maxLength={200} /></label>
          <label>{text(language, 'area')}<input name="area" maxLength={80} /></label>
        </div>
        <label>{text(language, 'linkedUnit')}<input name="unitSlug" maxLength={120} /></label>
        <label>{text(language, 'requirements')}<textarea name="notes" rows={4} maxLength={1200} value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-success" role="status">{message}</p>}
        <button className="button button-primary" type="submit" disabled={sending}>{sending ? text(language, 'sending') : text(language, 'submitAdvisory')}</button>
      </form>
    </section>
  );
}

