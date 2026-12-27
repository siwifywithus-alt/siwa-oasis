import { useState, type ChangeEvent } from 'react';
import type { Language } from './types';
import { brandLabel, rebrandText } from './brand';

type ToolKey = 'compare' | 'cashflow' | 'setup' | 'water' | 'solar' | 'area';
type PeriodKey = 'short' | 'medium' | 'long';

const COPY: Record<Language, Record<string, string>> = {
  ar: {
    compare: 'مقارنة الاستثمارات',
    compareLead: 'قارن مشروعًا زراعيًا ببديل آخر على المدى القصير والمتوسط والطويل.',
    comparisonSetup: 'مدخلات مقارنة عادلة',
    farmOption: 'المشروع الزراعي',
    alternativeOption: 'الاستثمار البديل',
    optionName: 'اسم خيار الاستثمار',
    startingCapital: 'رأس المال الأولي المشترك',
    discountRate: 'معدل الخصم السنوي المطلوب',
    short: 'قصير الأجل',
    medium: 'متوسط الأجل',
    long: 'طويل الأجل',
    horizonYear: 'سنة',
    horizonYears: 'سنوات',
    comparisonCashflows: 'صافي التدفق النقدي السنوي المتوقع',
    comparisonExitValues: 'قيمة البيع أو الأصل المتبقية عند نهاية المدة',
    exitValue: 'قيمة الخروج',
    npv: 'صافي القيمة الحالية (NPV)',
    irr: 'معدل العائد الداخلي (IRR)',
    discountedPayback: 'فترة الاسترداد المخصومة',
    totalRoi: 'العائد الكلي البسيط',
    npvDifference: 'فرق صافي القيمة الحالية',
    higherNpv: 'قيمة حالية أعلى وفق مدخلاتك',
    sameNpv: 'قيم صافية متقاربة وفق مدخلاتك',
    noIrr: 'غير متاح لهذا النمط النقدي',
    notRecovered: 'لم تُسترد ضمن الأفق المحدد',
    enterComparison: 'أدخل رأس المال ومعدل الخصم والتدفقات السنوية وقيم الخروج للمقارنة.',
    uniqueHorizons: 'اختر مددًا مرتبة: قصيرة < متوسطة < طويلة، من سنة إلى 15 سنة.',
    comparisonMethod: 'تعرض NPV قيمة التدفقات بعد الخصم. ويعرض IRR العائد السنوي الذي يجعل NPV صفرًا. قارن المؤشرين معًا؛ لا يعتمد القرار على IRR وحده.',
    comparisonFairness: 'استخدم العملة نفسها ورأس المال ومعدل الخصم نفسيهما للخيارين. حوّل المبالغ يدويًا بسعر صرف موثوق وحديث؛ لا توجد أسعار صرف مباشرة، وتغيير العملة يغيّر الملصق فقط ولا يحوّل الأرقام المدخلة. أدخل صفرًا صراحةً عند عدم وجود تدفق أو قيمة بيع.',
    comparisonDisclaimer: 'النتائج تقديرات حسابية وفق مدخلاتك فقط، وليست توصية أو ضمانًا للعائد. لا تشمل الضرائب أو التمويل أو المخاطر إلا إذا أدخلتها ضمن التدفقات.',
    annualCashflow: 'صافي التدفق النقدي في السنة',
    periodValue: 'قيمة الخروج عند المدة',
    currency: 'عملة المقارنة',
    title: 'أدوات تخطيط المشروع الزراعي',
    lead: 'حوّل بيانات أرضك وعروض الأسعار إلى خطة عملية واضحة.',
    dataNotice: 'لا نستخدم أسعارًا أو إنتاجية افتراضية. أدخل بياناتك الفعلية من عروض الأسعار وتقارير البئر والتربة.',
    localNotice: 'تُحسب النتائج داخل المتصفح. لا تُرسل إلى فرماوي إلا إذا اخترت طلب دراسة.',
    cashflow: 'التدفقات النقدية',
    cashflowLead: 'قدّر الربح السنوي وفترة استرداد رأس المال من أرقامك.',
    setup: 'ميزانية التجهيز',
    setupLead: 'اجمع تكاليف شراء وتجهيز الأرض في مكان واحد.',
    water: 'احتياج المياه',
    waterLead: 'حوّل معدل الري والمساحة إلى احتياج يومي وسنوي.',
    solar: 'الضخ والطاقة الشمسية',
    solarLead: 'قدّر قدرة المضخة والطاقة الشمسية من بيانات البئر والتشغيل.',
    area: 'تحويل المساحة',
    areaLead: 'حوّل بين الفدان والأكر والهكتار والمتر المربع.',
    initialInvestment: 'إجمالي الاستثمار الأولي',
    annualRevenue: 'الإيراد الإجمالي السنوي',
    annualCosts: 'تكاليف التشغيل السنوية',
    years: 'مدة المشروع بالسنوات',
    annualNet: 'صافي التشغيل السنوي',
    netAtEnd: 'صافي المشروع في نهاية المدة',
    roi: 'العائد على الاستثمار للمدة',
    payback: 'فترة الاسترداد التقديرية',
    year: 'السنة',
    annualCash: 'صافي التدفق السنوي',
    cumulativeCash: 'التدفق التراكمي بعد الاستثمار',
    setupArea: 'المساحة بالفدان',
    landPurchase: 'شراء الأرض',
    landPrep: 'تجهيز وتسوية الأرض',
    wellPump: 'البئر والمضخة',
    irrigationSystem: 'شبكة الري',
    solarSystem: 'منظومة الطاقة الشمسية',
    seedlings: 'البذور والشتلات',
    buildings: 'المباني والبنية الأساسية',
    otherCosts: 'تكاليف أخرى',
    totalSetup: 'إجمالي تكلفة التجهيز',
    costPerFeddan: 'تكلفة التجهيز لكل فدان',
    useSetup: 'استخدم إجمالي التجهيز كاستثمار أولي',
    dailyPerFeddan: 'احتياج المياه اليومي لكل فدان',
    irrigationDays: 'أيام الري في السنة',
    dailyWater: 'إجمالي الاحتياج اليومي',
    annualWater: 'إجمالي الاحتياج السنوي',
    litersPerDay: 'لتر يوميًا',
    waterInputHint: 'أدخل معدلًا موصى به لموقعك ومحصولك من مهندس زراعي أو دراسة ري.',
    dailyVolume: 'حجم الضخ اليومي',
    totalHead: 'الرفع الكلي للمياه',
    pumpHours: 'ساعات تشغيل المضخة يوميًا',
    pumpEfficiency: 'كفاءة المضخة (%)',
    sunHours: 'ساعات الشمس الفعالة يوميًا',
    solarEfficiency: 'كفاءة منظومة الطاقة (%)',
    pumpPower: 'قدرة المضخة التقديرية',
    dailyEnergy: 'طاقة الضخ اليومية',
    panelPower: 'قدرة الألواح التقديرية',
    useWater: 'استخدم احتياج المياه اليومي',
    solarInputHint: 'هذا تقدير أولي فقط. يلزم اعتماد التصميم من مهندس بعد قياس الرفع والتصرف والإشعاع الشمسي.',
    enterNumbers: 'أدخل البيانات المطلوبة لعرض نتيجة.',
    areaValue: 'المساحة',
    fromUnit: 'الوحدة المدخلة',
    feddan: 'فدان',
    acre: 'أكر',
    hectare: 'هكتار',
    squareMeters: 'متر مربع',
    convertedArea: 'المساحة بعد التحويل',
    requestStudy: 'أرسل هذه البيانات لطلب دراسة',
    noProfit: 'لا يمكن تقدير الاسترداد ما لم يكن صافي التشغيل موجبًا.',
    studySummary: 'ملخص تخطيط المزرعة',
    estimateDisclaimer: 'النتائج حسابات تخطيطية وفق مدخلاتك وليست دراسة جدوى أو توصية استثمارية.',
    scenarioDetails: 'عرض افتراضات محاكي الاستثمار',
    inflationRate: 'التضخم السنوي الافتراضي',
    landGrowthRate: 'نمو قيمة الأرض الافتراضي',
    cropReturnRate: 'معدل عائد النشاط الافتراضي',
    currentSimulatorNotice: 'هذه معدلات توضيحية ثابتة وليست بيانات سوق محلية موثقة؛ لا تشمل التكاليف الفعلية أو مخاطر المشروع.',
  },
  en: {
    compare: 'Compare investments',
    compareLead: 'Compare an agricultural project with another investment over short, medium, and long horizons.',
    comparisonSetup: 'Fair comparison inputs',
    farmOption: 'Agricultural project',
    alternativeOption: 'Alternative investment',
    optionName: 'Investment option name',
    startingCapital: 'Shared initial capital',
    discountRate: 'Required annual discount rate',
    short: 'Short term',
    medium: 'Medium term',
    long: 'Long term',
    horizonYear: 'year',
    horizonYears: 'years',
    comparisonCashflows: 'Expected annual net cash flows',
    comparisonExitValues: 'Resale or remaining asset value at each horizon',
    exitValue: 'Exit value',
    npv: 'Net present value (NPV)',
    irr: 'Internal rate of return (IRR)',
    discountedPayback: 'Discounted payback',
    totalRoi: 'Total simple return',
    npvDifference: 'NPV difference',
    higherNpv: 'Higher present value under your inputs',
    sameNpv: 'Similar present values under your inputs',
    noIrr: 'Not available for this cash-flow pattern',
    notRecovered: 'Not recovered within this horizon',
    enterComparison: 'Enter initial capital, discount rate, annual cash flows, and exit values to compare.',
    uniqueHorizons: 'Set ordered periods: short < medium < long, from 1 to 15 years.',
    comparisonMethod: 'NPV discounts each cash flow to today. IRR is the annual rate at which NPV becomes zero. Compare both; do not rely on IRR alone.',
    comparisonFairness: 'Use the same currency, initial capital, and discount rate for both options. Convert amounts yourself using a current verified exchange rate; no live FX rates are used. Changing currency only changes the label, not existing values. Enter zero explicitly when there is no cash flow or resale value.',
    comparisonDisclaimer: 'Results are calculations from your inputs, not investment advice or a return guarantee. Taxes, financing, and risks are excluded unless you include them in the cash flows.',
    annualCashflow: 'Net cash flow in year',
    periodValue: 'Exit value at horizon',
    currency: 'Comparison currency',
    title: 'Farm planning tools',
    lead: 'Turn your land details and supplier quotes into a practical project plan.',
    dataNotice: 'No default prices or yields are assumed. Enter your own figures from quotes, well tests, and soil reports.',
    localNotice: 'Calculations stay in your browser. They are sent to Farmawi only if you request a study.',
    cashflow: 'Cash flow',
    cashflowLead: 'Estimate annual operating profit and payback from your own figures.',
    setup: 'Setup budget',
    setupLead: 'Bring land purchase and development costs together.',
    water: 'Water demand',
    waterLead: 'Convert an irrigation rate and land area into daily and annual needs.',
    solar: 'Pumping & solar',
    solarLead: 'Estimate pump power and solar capacity from well and operating data.',
    area: 'Area conversion',
    areaLead: 'Convert between feddan, acre, hectare, and square metres.',
    initialInvestment: 'Total initial investment',
    annualRevenue: 'Annual gross revenue',
    annualCosts: 'Annual operating costs',
    years: 'Project duration in years',
    annualNet: 'Annual operating net',
    netAtEnd: 'Net project cash at end',
    roi: 'Return on investment for period',
    payback: 'Estimated payback period',
    year: 'Year',
    annualCash: 'Annual net cash flow',
    cumulativeCash: 'Cumulative cash after investment',
    setupArea: 'Area in feddan',
    landPurchase: 'Land purchase',
    landPrep: 'Land preparation and grading',
    wellPump: 'Well and pump',
    irrigationSystem: 'Irrigation network',
    solarSystem: 'Solar power system',
    seedlings: 'Seeds and seedlings',
    buildings: 'Buildings and infrastructure',
    otherCosts: 'Other costs',
    totalSetup: 'Total setup cost',
    costPerFeddan: 'Setup cost per feddan',
    useSetup: 'Use setup total as initial investment',
    dailyPerFeddan: 'Daily water need per feddan',
    irrigationDays: 'Irrigation days per year',
    dailyWater: 'Total daily water need',
    annualWater: 'Total annual water need',
    litersPerDay: 'litres per day',
    waterInputHint: 'Enter a rate recommended for your location and crop by an agronomist or irrigation study.',
    dailyVolume: 'Daily pumped volume',
    totalHead: 'Total dynamic head',
    pumpHours: 'Pump operating hours per day',
    pumpEfficiency: 'Pump efficiency (%)',
    sunHours: 'Peak sun hours per day',
    solarEfficiency: 'Solar system efficiency (%)',
    pumpPower: 'Estimated pump power',
    dailyEnergy: 'Daily pumping energy',
    panelPower: 'Estimated solar array capacity',
    useWater: 'Use daily water-plan result',
    solarInputHint: 'This is an initial estimate only. An engineer should confirm the design using measured head, flow, and solar resource.',
    enterNumbers: 'Enter the required figures to see a result.',
    areaValue: 'Area',
    fromUnit: 'Input unit',
    feddan: 'Feddan',
    acre: 'Acre',
    hectare: 'Hectare',
    squareMeters: 'Square metres',
    convertedArea: 'Converted area',
    requestStudy: 'Send these figures with a study request',
    noProfit: 'Payback cannot be estimated unless annual operating net is positive.',
    studySummary: 'Farm planning summary',
    estimateDisclaimer: 'These are planning calculations from your inputs, not a feasibility study or investment recommendation.',
    scenarioDetails: 'Show investment-simulator assumptions',
    inflationRate: 'Illustrative annual inflation',
    landGrowthRate: 'Illustrative land-value growth',
    cropReturnRate: 'Illustrative activity-return rate',
    currentSimulatorNotice: 'These fixed rates are illustrative, not verified local market data; actual project costs and risks are not included.',
  },
  nl: {
    compare: 'Investeringen vergelijken',
    compareLead: 'Vergelijk een landbouwproject met een alternatief op korte, middellange en lange termijn.',
    comparisonSetup: 'Invoer voor een eerlijke vergelijking',
    farmOption: 'Landbouwproject',
    alternativeOption: 'Alternatieve investering',
    optionName: 'Naam van de investering',
    startingCapital: 'Gedeeld startkapitaal',
    discountRate: 'Vereist jaarlijks discontopercentage',
    short: 'Korte termijn',
    medium: 'Middellange termijn',
    long: 'Lange termijn',
    horizonYear: 'jaar',
    horizonYears: 'jaar',
    comparisonCashflows: 'Verwachte netto kasstromen per jaar',
    comparisonExitValues: 'Verkoop- of restwaarde per horizon',
    exitValue: 'Eindwaarde',
    npv: 'Netto contante waarde (NPV)',
    irr: 'Intern rendement (IRR)',
    discountedPayback: 'Verdisconteerde terugverdientijd',
    totalRoi: 'Totaal eenvoudig rendement',
    npvDifference: 'NPV-verschil',
    higherNpv: 'Hogere huidige waarde volgens uw invoer',
    sameNpv: 'Vergelijkbare huidige waarden volgens uw invoer',
    noIrr: 'Niet beschikbaar voor dit kasstroompatroon',
    notRecovered: 'Niet terugverdiend binnen deze horizon',
    enterComparison: 'Vul startkapitaal, discontopercentage, jaarlijkse kasstromen en eindwaarden in.',
    uniqueHorizons: 'Stel oplopende perioden in: kort < middellang < lang, van 1 tot 15 jaar.',
    comparisonMethod: 'NPV verdisconteert elke kasstroom naar vandaag. IRR is het jaarlijkse rendement waarbij NPV nul wordt. Vergelijk beide; baseer een besluit niet alleen op IRR.',
    comparisonFairness: 'Gebruik dezelfde valuta, hetzelfde startkapitaal en hetzelfde discontopercentage. Reken bedragen zelf om met een actuele, gecontroleerde wisselkoers; er zijn geen live wisselkoersen. Valuta wijzigen verandert alleen het label, niet de ingevoerde bedragen. Vul expliciet nul in als er geen kasstroom of verkoopwaarde is.',
    comparisonDisclaimer: 'Resultaten zijn berekeningen op basis van uw invoer, geen beleggingsadvies of rendementsgarantie. Belastingen, financiering en risico’s ontbreken tenzij u ze in de kasstromen verwerkt.',
    annualCashflow: 'Netto kasstroom in jaar',
    periodValue: 'Eindwaarde na periode',
    currency: 'Vergelijkingsvaluta',
    title: 'Hulpmiddelen voor boerderijplanning',
    lead: 'Zet perceelgegevens en offertes om in een praktisch projectplan.',
    dataNotice: 'Er worden geen standaardprijzen of opbrengsten aangenomen. Vul eigen gegevens uit offertes, bronmetingen en bodemrapporten in.',
    localNotice: 'Berekeningen blijven in uw browser. Ze worden alleen naar Farmawi verzonden als u een studie aanvraagt.',
    cashflow: 'Kasstroom',
    cashflowLead: 'Schat jaarlijkse bedrijfswinst en terugverdientijd met uw eigen cijfers.',
    setup: 'Startbudget',
    setupLead: 'Breng aankoop- en ontwikkelingskosten samen.',
    water: 'Waterbehoefte',
    waterLead: 'Bereken dagelijkse en jaarlijkse behoefte op basis van irrigatie en oppervlakte.',
    solar: 'Pompen en zonne-energie',
    solarLead: 'Schat pompvermogen en zonnecapaciteit op basis van bron- en bedrijfsgegevens.',
    area: 'Oppervlakte omrekenen',
    areaLead: 'Reken tussen feddan, acre, hectare en vierkante meter.',
    initialInvestment: 'Totale initiële investering',
    annualRevenue: 'Bruto jaaromzet',
    annualCosts: 'Jaarlijkse bedrijfskosten',
    years: 'Projectduur in jaren',
    annualNet: 'Netto bedrijfsresultaat per jaar',
    netAtEnd: 'Netto projectkas aan het einde',
    roi: 'Rendement over de periode',
    payback: 'Geschatte terugverdientijd',
    year: 'Jaar',
    annualCash: 'Netto kasstroom per jaar',
    cumulativeCash: 'Cumulatieve kasstroom na investering',
    setupArea: 'Oppervlakte in feddan',
    landPurchase: 'Grondaankoop',
    landPrep: 'Grondvoorbereiding en egalisatie',
    wellPump: 'Bron en pomp',
    irrigationSystem: 'Irrigatienetwerk',
    solarSystem: 'Zonne-energiesysteem',
    seedlings: 'Zaden en zaailingen',
    buildings: 'Gebouwen en infrastructuur',
    otherCosts: 'Overige kosten',
    totalSetup: 'Totale startkosten',
    costPerFeddan: 'Startkosten per feddan',
    useSetup: 'Startkosten gebruiken als initiële investering',
    dailyPerFeddan: 'Dagelijkse waterbehoefte per feddan',
    irrigationDays: 'Irrigatiedagen per jaar',
    dailyWater: 'Totale dagelijkse waterbehoefte',
    annualWater: 'Totale jaarlijkse waterbehoefte',
    litersPerDay: 'liter per dag',
    waterInputHint: 'Vul een waarde in die een agronoom of irrigatieonderzoek adviseert voor uw locatie en gewas.',
    dailyVolume: 'Dagelijks opgepompt volume',
    totalHead: 'Totale opvoerhoogte',
    pumpHours: 'Bedrijfsuren pomp per dag',
    pumpEfficiency: 'Pomprendement (%)',
    sunHours: 'Piekzonuren per dag',
    solarEfficiency: 'Rendement zonne-energiesysteem (%)',
    pumpPower: 'Geschat pompvermogen',
    dailyEnergy: 'Dagelijkse pompenergie',
    panelPower: 'Geschat vermogen zonnepanelen',
    useWater: 'Dagelijkse uitkomst waterplan gebruiken',
    solarInputHint: 'Dit is alleen een eerste schatting. Een ingenieur moet het ontwerp controleren met gemeten opvoerhoogte, debiet en zonnegegevens.',
    enterNumbers: 'Vul de benodigde gegevens in voor een resultaat.',
    areaValue: 'Oppervlakte',
    fromUnit: 'Invoereenheid',
    feddan: 'Feddan',
    acre: 'Acre',
    hectare: 'Hectare',
    squareMeters: 'Vierkante meter',
    convertedArea: 'Omgerekende oppervlakte',
    requestStudy: 'Stuur deze gegevens met een studieaanvraag',
    noProfit: 'Terugverdientijd kan alleen worden geschat als het jaarlijkse bedrijfsresultaat positief is.',
    studySummary: 'Planningssamenvatting boerderij',
    estimateDisclaimer: 'Dit zijn planningsberekeningen op basis van uw invoer, geen haalbaarheidsstudie of beleggingsadvies.',
    scenarioDetails: 'Aannames investeringssimulator tonen',
    inflationRate: 'Indicatieve jaarlijkse inflatie',
    landGrowthRate: 'Indicatieve groei grondwaarde',
    cropReturnRate: 'Indicatieve activiteitsopbrengst',
    currentSimulatorNotice: 'Deze vaste percentages zijn indicatief en geen geverifieerde lokale marktgegevens; projectkosten en risico’s ontbreken.',
  },
};

const AREA_IN_SQUARE_METERS = { feddan: 4_200, acre: 4_046.8564224, hectare: 10_000 } as const;

function numericValue(value: string): number {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
}

function signedValue(value: string): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function netPresentValue(cashFlows: number[], rate: number): number {
  return cashFlows.reduce((value, cashFlow, period) => value + cashFlow / Math.pow(1 + rate, period), 0);
}

function internalRateOfReturn(cashFlows: number[]): number | null {
  const signs = cashFlows.filter((cashFlow) => cashFlow !== 0).map(Math.sign);
  const signChanges = signs.slice(1).filter((sign, index) => sign !== signs[index]).length;
  if (signChanges !== 1) return null;

  let lower = -0.99;
  let upper = 10;
  let lowerValue = netPresentValue(cashFlows, lower);
  let upperValue = netPresentValue(cashFlows, upper);
  while (lowerValue * upperValue > 0 && upper < 1_000_000) {
    upper = upper * 2 + 1;
    upperValue = netPresentValue(cashFlows, upper);
  }
  if (!Number.isFinite(lowerValue) || !Number.isFinite(upperValue) || lowerValue * upperValue > 0) return null;

  for (let iteration = 0; iteration < 100; iteration += 1) {
    const middle = (lower + upper) / 2;
    const middleValue = netPresentValue(cashFlows, middle);
    if (Math.abs(middleValue) < 0.000001) return middle;
    if (Math.sign(middleValue) === Math.sign(lowerValue)) {
      lower = middle;
      lowerValue = middleValue;
    } else {
      upper = middle;
      upperValue = middleValue;
    }
  }
  return (lower + upper) / 2;
}

function discountedPayback(initialInvestment: number, annualCashFlows: number[], rate: number): number | null {
  let cumulative = -initialInvestment;
  for (let index = 0; index < annualCashFlows.length; index += 1) {
    const presentValue = annualCashFlows[index] / Math.pow(1 + rate, index + 1);
    if (presentValue > 0 && cumulative + presentValue >= 0) {
      return index + (-cumulative / presentValue);
    }
    cumulative += presentValue;
  }
  return null;
}

function NumberField({
  label,
  value,
  onChange,
  unit,
  max,
  step = 'any',
  allowNegative = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  unit?: string;
  max?: number;
  step?: string;
  allowNegative?: boolean;
}) {
  return (
    <label className="planning-field">
      <span>{label}{unit && <small>{unit}</small>}</span>
      <input
        type="number"
        min={allowNegative ? undefined : 0}
        max={max}
        step={step}
        inputMode="decimal"
        value={value}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
      />
    </label>
  );
}

function TextField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string }) {
  return (
    <label className="planning-field">
      <span>{label}</span>
      <input type="text" maxLength={80} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function Metric({ label, value, emphasized = false }: { label: string; value: string; emphasized?: boolean }) {
  return (
    <article className={`planning-metric ${emphasized ? 'planning-metric-emphasized' : ''}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

export function FarmPlanningTools({
  language,
  onRequest,
}: {
  language: Language;
  onRequest: (summary: string) => void;
}) {
  const [activeTool, setActiveTool] = useState<ToolKey>('compare');
  const [currency, setCurrency] = useState<'EGP' | 'EUR'>('EGP');
  const [comparison, setComparison] = useState(() => ({
    initial: '',
    discountRate: '',
    short: '1',
    medium: '5',
    long: '10',
    farmName: '',
    alternativeName: '',
    farmFlows: Array<string>(15).fill(''),
    alternativeFlows: Array<string>(15).fill(''),
    farmExit: { short: '', medium: '', long: '' },
    alternativeExit: { short: '', medium: '', long: '' },
  }));
  const [cashflow, setCashflow] = useState({ investment: '', revenue: '', costs: '', years: '' });
  const [setup, setSetup] = useState({
    area: '',
    land: '',
    preparation: '',
    well: '',
    irrigation: '',
    solar: '',
    seedlings: '',
    infrastructure: '',
    other: '',
  });
  const [water, setWater] = useState({ area: '', dailyPerFeddan: '', days: '' });
  const [solar, setSolar] = useState({
    volume: '',
    head: '',
    pumpHours: '',
    pumpEfficiency: '',
    sunHours: '',
    systemEfficiency: '',
  });
  const [areaValue, setAreaValue] = useState('');
  const [areaUnit, setAreaUnit] = useState<keyof typeof AREA_IN_SQUARE_METERS>('feddan');

  const copy = (key: string) => rebrandText(COPY[language][key] || COPY.en[key] || key, language);
  const locale = language === 'ar' ? 'ar-EG' : language === 'nl' ? 'nl-NL' : 'en-GB';
  const numberFormat = (value: number) => value.toLocaleString(locale, { maximumFractionDigits: 2 });
  const horizonLabel = (years: number) => `${numberFormat(years)} ${years === 1 ? copy('horizonYear') : copy('horizonYears')}`;
  const money = (value: number) => `${numberFormat(value)} ${currency}`;
  const input = (value: string) => numericValue(value);

  const initialInvestment = input(cashflow.investment);
  const annualRevenue = input(cashflow.revenue);
  const annualCosts = input(cashflow.costs);
  const projectYears = Math.min(30, Math.floor(input(cashflow.years)));
  const annualNet = annualRevenue - annualCosts;
  const cashflowReady = [cashflow.investment, cashflow.revenue, cashflow.costs, cashflow.years].every((value) => value !== '') && projectYears > 0;
  const cashflowEnd = annualNet * projectYears - initialInvestment;
  const setupCost = Object.entries(setup)
    .filter(([key]) => key !== 'area')
    .reduce((total, [, value]) => total + input(value), 0);
  const waterDaily = input(water.area) * input(water.dailyPerFeddan);
  const waterAnnual = waterDaily * Math.min(366, Math.floor(input(water.days)));
  const waterReady = water.area !== '' && water.dailyPerFeddan !== '' && water.days !== '';
  const pumpHours = input(solar.pumpHours);
  const pumpEfficiency = input(solar.pumpEfficiency) / 100;
  const pumpPower = pumpHours > 0 && pumpEfficiency > 0
    ? 0.002725 * input(solar.volume) * input(solar.head) / pumpHours / pumpEfficiency
    : 0;
  const dailyEnergy = pumpPower * pumpHours;
  const sunHours = input(solar.sunHours);
  const systemEfficiency = input(solar.systemEfficiency) / 100;
  const panelPower = sunHours > 0 && systemEfficiency > 0 ? dailyEnergy / sunHours / systemEfficiency : 0;
  const solarReady = [solar.volume, solar.head, solar.pumpHours, solar.pumpEfficiency, solar.sunHours, solar.systemEfficiency]
    .every((value) => value !== '')
    && pumpHours > 0
    && pumpEfficiency > 0
    && sunHours > 0
    && systemEfficiency > 0;
  const areaSquareMeters = numericValue(areaValue) * AREA_IN_SQUARE_METERS[areaUnit];
  const converted = {
    feddan: areaSquareMeters / AREA_IN_SQUARE_METERS.feddan,
    acre: areaSquareMeters / AREA_IN_SQUARE_METERS.acre,
    hectare: areaSquareMeters / AREA_IN_SQUARE_METERS.hectare,
    squareMeters: areaSquareMeters,
  };
  const areaReady = areaValue !== '' && numericValue(areaValue) > 0;
  const periodKeys: PeriodKey[] = ['short', 'medium', 'long'];
  const comparisonHorizons = periodKeys.map((period) => Number(comparison[period]));
  const comparisonHorizonOrderValid = comparisonHorizons.every((years) => Number.isInteger(years) && years >= 1 && years <= 15)
    && comparisonHorizons[0] < comparisonHorizons[1]
    && comparisonHorizons[1] < comparisonHorizons[2];
  const comparisonPeriods = periodKeys.map((period) => ({
    period,
    years: Math.min(15, Math.max(1, Math.floor(numericValue(comparison[period])))),
  }));
  const farmOptionName = comparison.farmName.trim() || copy('farmOption');
  const alternativeOptionName = comparison.alternativeName.trim() || copy('alternativeOption');
  const rawDiscountRate = Number(comparison.discountRate);
  const discountRate = rawDiscountRate / 100;
  const comparisonInitial = numericValue(comparison.initial);
  const comparisonInputsReady = comparison.initial !== ''
    && comparisonInitial > 0
    && comparison.discountRate !== ''
    && Number.isFinite(rawDiscountRate)
    && rawDiscountRate >= 0
    && rawDiscountRate <= 100
    && comparisonHorizonOrderValid;
  const tools: ToolKey[] = ['compare', 'cashflow', 'setup', 'water', 'solar', 'area'];
  const setupFields: Array<[keyof typeof setup, string]> = [
    ['land', 'landPurchase'],
    ['preparation', 'landPrep'],
    ['well', 'wellPump'],
    ['irrigation', 'irrigationSystem'],
    ['solar', 'solarSystem'],
    ['seedlings', 'seedlings'],
    ['infrastructure', 'buildings'],
    ['other', 'otherCosts'],
  ];

  function requestSummary(summary: string) {
    onRequest(`${copy('studySummary')}\n${summary}`);
  }

  function getComparisonMetrics(period: PeriodKey, years: number, isFarm: boolean) {
    const annualCashflows = isFarm ? comparison.farmFlows : comparison.alternativeFlows;
    const exitValue = isFarm ? comparison.farmExit[period] : comparison.alternativeExit[period];
    if (!comparisonInputsReady || exitValue === '' || annualCashflows.slice(0, years).some((value) => value === '')) return null;
    const projectFlows = annualCashflows.slice(0, years).map(signedValue);
    projectFlows[years - 1] += numericValue(exitValue);
    const cashFlows = [-comparisonInitial, ...projectFlows];
    return {
      npv: netPresentValue(cashFlows, discountRate),
      irr: internalRateOfReturn(cashFlows),
      payback: discountedPayback(comparisonInitial, projectFlows, discountRate),
      roi: (projectFlows.reduce((total, value) => total + value, 0) - comparisonInitial) / comparisonInitial * 100,
    };
  }

  return (
    <section id="planning-tools" className="feature-section planning-tools-section">
      <div className="section-wrap">
        <div className="feature-heading">
          <span className="eyebrow eyebrow-green">{brandLabel(language)} • SIWA</span>
          <h2>{copy('title')}</h2>
          <p>{copy('lead')}</p>
        </div>
        <div className="planning-notices">
          <p className="planning-notice"><strong>{copy('dataNotice')}</strong></p>
          <p className="planning-privacy">{copy('localNotice')}</p>
        </div>

        <div className="planning-workspace">
          <div className="planning-tabs" role="tablist" aria-label={copy('title')}>
            {tools.map((tool, index) => (
              <button
                id={`planning-tab-${tool}`}
                key={tool}
                type="button"
                role="tab"
                aria-selected={activeTool === tool}
                aria-controls={`planning-panel-${tool}`}
                tabIndex={activeTool === tool ? 0 : -1}
                className={activeTool === tool ? 'active' : ''}
                onClick={() => setActiveTool(tool)}
              >
                <span>{String(index + 1).padStart(2, '0')}</span>{copy(tool)}
              </button>
            ))}
          </div>

          <div id={`planning-panel-${activeTool}`} className="planning-panel" role="tabpanel" aria-labelledby={`planning-tab-${activeTool}`}>
            <div className="planning-panel-heading">
              <div>
                <span className="eyebrow eyebrow-green">{copy(activeTool)}</span>
                <h3>{copy(`${activeTool}Lead`)}</h3>
              </div>
            </div>

            {activeTool === 'compare' && (
              <div className="investment-comparison">
                <div className="comparison-assumptions">
                  <h4>{copy('comparisonSetup')}</h4>
                  <div className="planning-input-grid">
                    <label className="planning-field">
                      <span>{copy('currency')}</span>
                      <select value={currency} onChange={(event) => setCurrency(event.target.value === 'EUR' ? 'EUR' : 'EGP')}>
                        <option value="EGP">EGP</option>
                        <option value="EUR">EUR</option>
                      </select>
                    </label>
                    <NumberField label={copy('startingCapital')} unit={currency} value={comparison.initial} onChange={(initial) => setComparison((state) => ({ ...state, initial }))} />
                    <NumberField label={copy('discountRate')} unit="%" value={comparison.discountRate} onChange={(discountRate) => setComparison((state) => ({ ...state, discountRate }))} max={100} />
                    <TextField label={copy('farmOption')} value={comparison.farmName} placeholder={copy('farmOption')} onChange={(farmName) => setComparison((state) => ({ ...state, farmName }))} />
                    <TextField label={copy('alternativeOption')} value={comparison.alternativeName} placeholder={copy('alternativeOption')} onChange={(alternativeName) => setComparison((state) => ({ ...state, alternativeName }))} />
                    {periodKeys.map((period) => (
                      <NumberField
                        key={period}
                        label={copy(period)}
                        unit={copy('horizonYears')}
                        value={comparison[period]}
                        onChange={(years) => setComparison((state) => ({ ...state, [period]: years }))}
                        max={15}
                        step="1"
                      />
                    ))}
                  </div>
                  {!comparisonHorizonOrderValid && <p className="form-error" role="alert">{copy('uniqueHorizons')}</p>}
                  <p className="planning-field-hint">{copy('comparisonFairness')}</p>
                </div>

                <div className="comparison-cashflows">
                  <h4>{copy('comparisonCashflows')}</h4>
                  <div className="comparison-cashflow-row comparison-cashflow-header">
                    <span>{copy('year')}</span><strong>{farmOptionName}</strong><strong>{alternativeOptionName}</strong>
                  </div>
                  {Array.from({ length: comparisonHorizonOrderValid ? comparisonHorizons[2] : 0 }, (_, index) => (
                    <div className="comparison-cashflow-row" key={index}>
                      <span>{index + 1}</span>
                      <label>
                        <span className="sr-only">{`${copy('annualCashflow')} ${index + 1} · ${farmOptionName} (${currency})`}</span>
                        <input
                          type="number"
                          step="any"
                          inputMode="decimal"
                          value={comparison.farmFlows[index]}
                          onChange={(event) => setComparison((state) => ({
                            ...state,
                            farmFlows: state.farmFlows.map((value, flowIndex) => flowIndex === index ? event.target.value : value),
                          }))}
                        />
                      </label>
                      <label>
                        <span className="sr-only">{`${copy('annualCashflow')} ${index + 1} · ${alternativeOptionName} (${currency})`}</span>
                        <input
                          type="number"
                          step="any"
                          inputMode="decimal"
                          value={comparison.alternativeFlows[index]}
                          onChange={(event) => setComparison((state) => ({
                            ...state,
                            alternativeFlows: state.alternativeFlows.map((value, flowIndex) => flowIndex === index ? event.target.value : value),
                          }))}
                        />
                      </label>
                    </div>
                  ))}
                </div>

                <div className="comparison-exit-values">
                  <h4>{copy('comparisonExitValues')}</h4>
                  {comparisonPeriods.map(({ period, years }) => (
                    <div className="comparison-exit-period" key={period}>
                      <strong>{copy(period)} · {horizonLabel(years)}</strong>
                      <div className="planning-input-grid">
                        <NumberField
                          label={`${farmOptionName} · ${copy('exitValue')}`}
                          unit={currency}
                          value={comparison.farmExit[period]}
                          onChange={(value) => setComparison((state) => ({ ...state, farmExit: { ...state.farmExit, [period]: value } }))}
                        />
                        <NumberField
                          label={`${alternativeOptionName} · ${copy('exitValue')}`}
                          unit={currency}
                          value={comparison.alternativeExit[period]}
                          onChange={(value) => setComparison((state) => ({ ...state, alternativeExit: { ...state.alternativeExit, [period]: value } }))}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="comparison-results">
                  <h4>{copy('npv')}</h4>
                  {comparisonPeriods.map(({ period, years }) => {
                    const farm = getComparisonMetrics(period, years, true);
                    const alternative = getComparisonMetrics(period, years, false);
                    return (
                      <article className="comparison-period-card" key={period}>
                        <header><span>{copy(period)}</span><strong>{horizonLabel(years)}</strong></header>
                        {farm && alternative ? (
                          <>
                            <div className="comparison-option-grid">
                              {[
                                { name: farmOptionName, metrics: farm, winner: farm.npv > alternative.npv },
                                { name: alternativeOptionName, metrics: alternative, winner: alternative.npv > farm.npv },
                              ].map((option) => (
                                <section className={`comparison-option ${option.winner ? 'comparison-option-winner' : ''}`} key={option.name}>
                                  <h5>{option.name}</h5>
                                  <Metric label={copy('npv')} value={money(option.metrics.npv)} emphasized />
                                  <dl>
                                    <div><dt>{copy('irr')}</dt><dd>{option.metrics.irr === null ? copy('noIrr') : `${numberFormat(option.metrics.irr * 100)}%`}</dd></div>
                                    <div><dt>{copy('discountedPayback')}</dt><dd>{option.metrics.payback === null ? copy('notRecovered') : horizonLabel(option.metrics.payback)}</dd></div>
                                    <div><dt>{copy('totalRoi')}</dt><dd>{numberFormat(option.metrics.roi)}%</dd></div>
                                  </dl>
                                </section>
                              ))}
                            </div>
                            <p className="comparison-npv-difference">{copy('npvDifference')}: {money(farm.npv - alternative.npv)}</p>
                            <p className="comparison-insight">
                              {Math.abs(farm.npv - alternative.npv) < 0.01
                                ? copy('sameNpv')
                                : `${farm.npv > alternative.npv ? farmOptionName : alternativeOptionName}: ${copy('higherNpv')}`}
                            </p>
                          </>
                        ) : <p className="planning-empty">{copy('enterComparison')}</p>}
                      </article>
                    );
                  })}
                </div>
                <p className="planning-field-hint">{copy('comparisonMethod')}</p>
                {comparisonPeriods.every(({ period, years }) => getComparisonMetrics(period, years, true) && getComparisonMetrics(period, years, false)) && (
                  <button className="button button-primary" type="button" onClick={() => {
                    const annualSummary = Array.from({ length: comparisonHorizons[2] }, (_, index) => (
                      `${copy('year')} ${index + 1}: ${farmOptionName} ${money(signedValue(comparison.farmFlows[index]))}; ${alternativeOptionName} ${money(signedValue(comparison.alternativeFlows[index]))}`
                    )).join('\n');
                    const exitSummary = comparisonPeriods.map(({ period, years }) => (
                      `${copy(period)} (${horizonLabel(years)}): ${farmOptionName} ${money(numericValue(comparison.farmExit[period]))}; ${alternativeOptionName} ${money(numericValue(comparison.alternativeExit[period]))}`
                    )).join('\n');
                    const comparisonSummary = comparisonPeriods.map(({ period, years }) => {
                      const farm = getComparisonMetrics(period, years, true);
                      const alternative = getComparisonMetrics(period, years, false);
                      return farm && alternative
                        ? `${copy(period)} (${horizonLabel(years)}): ${farmOptionName} NPV ${money(farm.npv)}, IRR ${farm.irr === null ? copy('noIrr') : `${numberFormat(farm.irr * 100)}%`}; ${alternativeOptionName} NPV ${money(alternative.npv)}, IRR ${alternative.irr === null ? copy('noIrr') : `${numberFormat(alternative.irr * 100)}%`}.`
                        : '';
                    }).filter(Boolean).join('\n');
                    requestSummary(`${copy('startingCapital')}: ${money(comparisonInitial)}; ${copy('discountRate')}: ${numberFormat(rawDiscountRate)}%\n${copy('comparisonCashflows')}:\n${annualSummary}\n${copy('comparisonExitValues')}:\n${exitSummary}\n${comparisonSummary}`);
                  }}>{copy('requestStudy')}</button>
                )}
                <p className="feature-disclaimer">{copy('comparisonDisclaimer')}</p>
              </div>
            )}

            {activeTool === 'cashflow' && (
              <div className="planning-tool-layout">
                <div className="planning-input-grid">
                  <NumberField label={copy('initialInvestment')} unit={currency} value={cashflow.investment} onChange={(investment) => setCashflow((state) => ({ ...state, investment }))} />
                  <NumberField label={copy('annualRevenue')} unit={`${currency} / year`} value={cashflow.revenue} onChange={(revenue) => setCashflow((state) => ({ ...state, revenue }))} />
                  <NumberField label={copy('annualCosts')} unit={`${currency} / year`} value={cashflow.costs} onChange={(costs) => setCashflow((state) => ({ ...state, costs }))} />
                  <NumberField label={copy('years')} value={cashflow.years} onChange={(years) => setCashflow((state) => ({ ...state, years }))} max={30} step="1" />
                </div>
                <div className="planning-results">
                  {!cashflowReady ? <p className="planning-empty">{copy('enterNumbers')}</p> : (
                    <>
                      <div className="planning-metrics">
                        <Metric label={copy('annualNet')} value={money(annualNet)} />
                        <Metric label={copy('netAtEnd')} value={money(cashflowEnd)} emphasized />
                        <Metric label={copy('roi')} value={initialInvestment > 0 ? `${numberFormat(cashflowEnd / initialInvestment * 100)}%` : '—'} />
                        <Metric label={copy('payback')} value={annualNet > 0 ? `${numberFormat(initialInvestment / annualNet)} ${copy('years')}` : copy('noProfit')} />
                      </div>
                      <div className="cashflow-table-wrap">
                        <table className="cashflow-table">
                          <thead><tr><th>{copy('year')}</th><th>{copy('annualCash')}</th><th>{copy('cumulativeCash')}</th></tr></thead>
                          <tbody>
                            {Array.from({ length: projectYears }, (_, index) => (
                              <tr key={index}><td>{index + 1}</td><td>{money(annualNet)}</td><td>{money(annualNet * (index + 1) - initialInvestment)}</td></tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <button className="button button-primary" type="button" onClick={() => requestSummary(`${copy('initialInvestment')}: ${money(initialInvestment)}; ${copy('annualRevenue')}: ${money(annualRevenue)}; ${copy('annualCosts')}: ${money(annualCosts)}; ${copy('years')}: ${projectYears}; ${copy('netAtEnd')}: ${money(cashflowEnd)}`)}>{copy('requestStudy')}</button>
                    </>
                  )}
                </div>
              </div>
            )}

            {activeTool === 'setup' && (
              <div className="planning-tool-layout">
                <div className="planning-input-grid">
                  <NumberField label={copy('setupArea')} unit={copy('feddan')} value={setup.area} onChange={(area) => setSetup((state) => ({ ...state, area }))} />
                  {setupFields.map(([field, label]) => (
                    <NumberField key={field} label={copy(label)} unit={currency} value={setup[field]} onChange={(value) => setSetup((state) => ({ ...state, [field]: value }))} />
                  ))}
                </div>
                <div className="planning-results">
                  <div className="planning-metrics">
                    <Metric label={copy('totalSetup')} value={money(setupCost)} emphasized />
                    <Metric label={copy('costPerFeddan')} value={input(setup.area) > 0 ? money(setupCost / input(setup.area)) : '—'} />
                  </div>
                  <button className="button button-primary" type="button" disabled={setupCost <= 0} onClick={() => {
                    setCashflow((state) => ({ ...state, investment: String(setupCost) }));
                    setActiveTool('cashflow');
                  }}>{copy('useSetup')}</button>
                </div>
              </div>
            )}

            {activeTool === 'water' && (
              <div className="planning-tool-layout">
                <div className="planning-input-grid">
                  <NumberField label={copy('setupArea')} unit={copy('feddan')} value={water.area} onChange={(area) => setWater((state) => ({ ...state, area }))} />
                  <NumberField label={copy('dailyPerFeddan')} unit="m³ / feddan / day" value={water.dailyPerFeddan} onChange={(dailyPerFeddan) => setWater((state) => ({ ...state, dailyPerFeddan }))} />
                  <NumberField label={copy('irrigationDays')} value={water.days} onChange={(days) => setWater((state) => ({ ...state, days }))} max={366} step="1" />
                  <p className="planning-field-hint">{copy('waterInputHint')}</p>
                </div>
                <div className="planning-results">
                  {!waterReady ? <p className="planning-empty">{copy('enterNumbers')}</p> : (
                    <>
                      <div className="planning-metrics">
                        <Metric label={copy('dailyWater')} value={`${numberFormat(waterDaily)} m³ / day`} emphasized />
                        <Metric label={copy('annualWater')} value={`${numberFormat(waterAnnual)} m³ / year`} />
                        <Metric label={copy('litersPerDay')} value={`${numberFormat(waterDaily * 1_000)} L`} />
                      </div>
                      <button className="button button-primary" type="button" onClick={() => {
                        setSolar((state) => ({ ...state, volume: String(waterDaily) }));
                        setActiveTool('solar');
                      }}>{copy('useWater')}</button>
                      <button className="button button-outline" type="button" onClick={() => requestSummary(`${copy('dailyWater')}: ${numberFormat(waterDaily)} m³/day; ${copy('annualWater')}: ${numberFormat(waterAnnual)} m³/year; ${copy('setupArea')}: ${numberFormat(input(water.area))}`)}>{copy('requestStudy')}</button>
                    </>
                  )}
                </div>
              </div>
            )}

            {activeTool === 'solar' && (
              <div className="planning-tool-layout">
                <div className="planning-input-grid">
                  <NumberField label={copy('dailyVolume')} unit="m³ / day" value={solar.volume} onChange={(volume) => setSolar((state) => ({ ...state, volume }))} />
                  <NumberField label={copy('totalHead')} unit="m" value={solar.head} onChange={(head) => setSolar((state) => ({ ...state, head }))} />
                  <NumberField label={copy('pumpHours')} unit="hours / day" value={solar.pumpHours} onChange={(pumpHours) => setSolar((state) => ({ ...state, pumpHours }))} max={24} />
                  <NumberField label={copy('pumpEfficiency')} unit="%" value={solar.pumpEfficiency} onChange={(pumpEfficiency) => setSolar((state) => ({ ...state, pumpEfficiency }))} max={100} />
                  <NumberField label={copy('sunHours')} unit="hours / day" value={solar.sunHours} onChange={(sunHours) => setSolar((state) => ({ ...state, sunHours }))} max={24} />
                  <NumberField label={copy('solarEfficiency')} unit="%" value={solar.systemEfficiency} onChange={(systemEfficiency) => setSolar((state) => ({ ...state, systemEfficiency }))} max={100} />
                </div>
                <div className="planning-results">
                  {!solarReady ? <p className="planning-empty">{copy('enterNumbers')}</p> : (
                    <>
                      <div className="planning-metrics">
                        <Metric label={copy('pumpPower')} value={`${numberFormat(pumpPower)} kW`} emphasized />
                        <Metric label={copy('dailyEnergy')} value={`${numberFormat(dailyEnergy)} kWh`} />
                        <Metric label={copy('panelPower')} value={`${numberFormat(panelPower)} kWp`} />
                      </div>
                      <p className="planning-field-hint">{copy('solarInputHint')}</p>
                      <button className="button button-primary" type="button" onClick={() => requestSummary(`${copy('dailyVolume')}: ${numberFormat(input(solar.volume))} m³/day; ${copy('totalHead')}: ${numberFormat(input(solar.head))} m; ${copy('pumpPower')}: ${numberFormat(pumpPower)} kW; ${copy('panelPower')}: ${numberFormat(panelPower)} kWp`)}>{copy('requestStudy')}</button>
                    </>
                  )}
                </div>
              </div>
            )}

            {activeTool === 'area' && (
              <div className="planning-tool-layout planning-area-layout">
                <div className="planning-input-grid">
                  <NumberField label={copy('areaValue')} value={areaValue} onChange={setAreaValue} />
                  <label className="planning-field">
                    <span>{copy('fromUnit')}</span>
                    <select value={areaUnit} onChange={(event) => setAreaUnit(event.target.value as keyof typeof AREA_IN_SQUARE_METERS)}>
                      <option value="feddan">{copy('feddan')}</option>
                      <option value="acre">{copy('acre')}</option>
                      <option value="hectare">{copy('hectare')}</option>
                    </select>
                  </label>
                </div>
                <div className="planning-results">
                  {!areaReady ? <p className="planning-empty">{copy('enterNumbers')}</p> : (
                    <>
                      <h4>{copy('convertedArea')}</h4>
                      <div className="planning-metrics">
                        <Metric label={copy('feddan')} value={numberFormat(converted.feddan)} emphasized />
                        <Metric label={copy('acre')} value={numberFormat(converted.acre)} />
                        <Metric label={copy('hectare')} value={numberFormat(converted.hectare)} />
                        <Metric label={copy('squareMeters')} value={`${numberFormat(converted.squareMeters)} m²`} />
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        <p className="feature-disclaimer">{copy('estimateDisclaimer')}</p>
      </div>
    </section>
  );
}

export function simulatorAssumptionText(language: Language, key: string): string {
  return COPY[language][key] || COPY.en[key] || key;
}
