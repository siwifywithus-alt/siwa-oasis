export interface BrokerageContractTemplate {
  id: string;
  code: string;
  titleAr: string;
  titleEn: string;
  defaultPercent: number;
  exclusivityAr: string;
  exclusivityEn: string;
  summaryAr: string;
  summaryEn: string;
  termsAr: string[];
  termsEn: string[];
}

export const BROKERAGE_CONTRACTS: BrokerageContractTemplate[] = [
  {
    id: 'exclusive-2-5',
    code: 'BRK-EXC-25',
    titleAr: 'عقد وساطة وتسويق حصري (نسبة 2.5%)',
    titleEn: 'Exclusive Brokerage & Marketing Contract (2.5%)',
    defaultPercent: 2.5,
    exclusivityAr: 'حصري لمدة 6 أشهر',
    exclusivityEn: 'Exclusive (6 Months)',
    summaryAr: 'تفويض حصري لشركة بلا حدود لتسويق وبيع الوحدة الزراعية بأفضل سعر مع تصوير احترافي وفحص قانوني كامل.',
    summaryEn: 'Exclusive mandate for Belahdood to market and sell the agricultural unit at best price with full media and legal audit.',
    termsAr: [
      'يلتزم الطرف الأول (المالك) بتفويض الطرف الثاني (بلا حدود) تسويقياً بشكل حصري لمدة 6 أشهر من تاريخ التوقيع.',
      'تستحق شركة بلا حدود نسبة وساطة قدرها 2.5% فقط من إجمالي قيمة البيع الفعلية عند إتمام التعاقد أو استلام العربون.',
      'تلتزم بلا حدود بإعداد ملف العرض، التصوير الميداني، الفحص الفني والقانوني، واستقطاب المشترين الجادين بأفضل سعر سوقي.',
      'يتم سداد العمولة فور توقيع العقد النهائي أو طبقاً لجدول الدفعات المتفق عليه بين الأطراف.',
    ],
    termsEn: [
      'Owner grants Belahdood exclusive marketing rights for 6 months from execution.',
      'Brokerage commission is 2.5% of the final gross sale value, due upon contract execution/deposit.',
      'Belahdood provides media production, technical/legal verification, and qualified buyer negotiation.',
    ],
  },
  {
    id: 'non-exclusive-3-5',
    code: 'BRK-OPEN-35',
    titleAr: 'عقد وساطة وتسويق غير حصري (نسبة 3.5%)',
    titleEn: 'Non-Exclusive Brokerage Contract (3.5%)',
    defaultPercent: 3.5,
    exclusivityAr: 'غير حصري — مرن',
    exclusivityEn: 'Non-Exclusive — Flexible',
    summaryAr: 'يتيح للمالك عرض وحدته عبر بلا حدود مع الاحتفاظ بحقه في البيع المباشر، وتُستحق النسبة فقط في حال البيع عن طريق بلا حدود.',
    summaryEn: 'Allows the owner to list on Belahdood while keeping independent sale rights; commission applies only on Belahdood-sourced buyers.',
    termsAr: [
      'يحق للمالك تسويق وحدته مباشرة أو عبر أطراف أخرى دون أي قيود حصرية.',
      'في حال إتمام البيع لمشترٍ تم تقديمه أو تسجيله عبر منصة بلا حدود، تستحق الشركة نسبة وساطة قدرها 3.5% من إجمالي الصفقة.',
      'يلتزم الطرفان بتوثيق معاينات المشترين المحالين من بلا حدود لحفظ حقوق الوساطة.',
    ],
    termsEn: [
      'Owner retains full freedom to sell independently or through other channels.',
      'A 3.5% brokerage fee applies strictly when the buyer is introduced or registered through Belahdood.',
      'All Belahdood-referred site visits are logged to protect brokerage attribution.',
    ],
  },
  {
    id: 'value-add-5',
    code: 'BRK-DEV-50',
    titleAr: 'عقد وساطة وتطوير ورفع قيمة الأصل قبل البيع (نسبة 5%)',
    titleEn: 'Value-Add Brokerage & Asset Preparation (5%)',
    defaultPercent: 5,
    exclusivityAr: 'حصري + خطة رفع قيمة',
    exclusivityEn: 'Exclusive + Value-Add Prep',
    summaryAr: 'تشمل استيفاء الأوراق، التجهيز الميداني، تحسين العرض، ثم البيع بأعلى قيمة سوقية ممكنة.',
    summaryEn: 'Includes paperwork clearance, site preparation, presentation upgrade, and premium exit marketing.',
    termsAr: [
      'تقوم بلا حدود بإدارة ملف تجهيز الوحدة (استكمال المستندات، الرفع المساحي، التصوير الجوي والميداني) قبل الطرح.',
      'تستحق بلا حدود نسبة 5% من قيمة البيع الإجمالية نظير الوساطة المتكاملة وإدارة التجهيز والتفاوض.',
      'أي مصروفات فنية أو هندسية ميدانية يتم اعتمادها مسبقاً بفواتير مستقلة وبموافقة كتابية من المالك.',
    ],
    termsEn: [
      'Belahdood manages pre-sale readiness (paperwork, surveying, photo/video production) prior to market launch.',
      'Commission is 5% of total sale price covering full-cycle brokerage and preparation management.',
      'Direct third-party engineering/field costs are pre-approved separately in writing by the owner.',
    ],
  },
  {
    id: 'supervision-15',
    code: 'SUP-MGT-15',
    titleAr: 'عقد إشراف ومتابعة زراعية وإدارة حصاد (نسبة 15% من العائد)',
    titleEn: 'Farm Supervision & Harvest Marketing Contract (15% of Net Yield)',
    defaultPercent: 15,
    exclusivityAr: 'عقد إشراف سنوي قابل للتجديد',
    exclusivityEn: 'Annual Renewable Supervision',
    summaryAr: 'تتولى بلا حدود الإشراف الفني والإداري وتوفير العمالة والبذور وتسويق المحاصيل بأفضل الأسعار مقابل نسبة من صافي العائد.',
    summaryEn: 'Belahdood oversees agronomy, labor, elite inputs, and harvest sales at top prices for a share of net crop proceeds.',
    termsAr: [
      'تتولى بلا حدود وضع خطة الإنشاء أو التفعيل والمتابعة الدورية وتوفير المتخصصين عند الحاجة.',
      'تُصدر بلا حدود تقارير فنية ومالية دورية موثقة بالصور والفيديو للمالك.',
      'تستحق بلا حدود نسبة 15% من صافي عوائد المحاصيل المسوّقة (أو أتعاب إشراف متفق عليها في حالة الأراضي غير المنتجة بعد).',
    ],
    termsEn: [
      'Belahdood executes phased reclamation/activation plans and escalates to vetted specialists whenever required.',
      'Owner receives periodic technical and financial reports with photo/video evidence.',
      'Belahdood earns 15% of net marketed harvest proceeds (or an agreed retainer during pre-harvest setup).',
    ],
  },
  {
    id: 'custom-agreed',
    code: 'BRK-CUS-00',
    titleAr: 'عقد اتفاق خاص (نسبة وشروط متفق عليها)',
    titleEn: 'Custom Agreed Contract (Tailored % & Terms)',
    defaultPercent: 3,
    exclusivityAr: 'حسب الاتفاق المكتوب',
    exclusivityEn: 'As Mutually Agreed',
    summaryAr: 'صياغة مرنة تتيح تحديد النسبة المئوية الخاصة والشروط الإضافية المتفق عليها بين المالك وبلا حدود.',
    summaryEn: 'Flexible mandate allowing custom commission percentage and bespoke terms agreed between Owner and Belahdood.',
    termsAr: [
      'تُطبق النسبة المئوية والشروط الخاصة المدونة أدناه بين الطرفين وتُعد جزءاً لا يتجزأ من هذا الاتفاق.',
      'تلتزم بلا حدود ببذل العناية المهنية الكاملة وتحقيق أفضل سعر ممكن لصالح العميل.',
    ],
    termsEn: [
      'The custom commission percentage and bespoke clauses entered below govern this agreement.',
      'Belahdood commits to professional due diligence and best-price commercial representation.',
    ],
  },
];

export function buildDownloadableContractHtml(opts: {
  template: BrokerageContractTemplate;
  percent: number;
  ownerName?: string;
  contact?: string;
  location?: string;
  area?: string;
  dealValue?: number;
  customTerms?: string;
  refCode?: string;
  ar?: boolean;
}) {
  const { template, percent, ownerName, contact, location, area, dealValue, customTerms, refCode, ar = true } = opts;
  const estComm = dealValue && percent ? ((dealValue * percent) / 100).toLocaleString() : '—';
  const termsList = ar ? template.termsAr : template.termsEn;
  const dir = ar ? 'rtl' : 'ltr';

  return `<!DOCTYPE html>
<html lang="${ar ? 'ar' : 'en'}" dir="${dir}">
<head>
<meta charset="utf-8" />
<title>${ar ? template.titleAr : template.titleEn}</title>
<style>
  body { font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif; color: #1c2820; max-width: 820px; margin: 32px auto; padding: 32px; border: 2px solid #c0903c; border-radius: 14px; line-height: 1.8; }
  h1 { color: #1c2820; border-bottom: 2px solid #c0903c; padding-bottom: 10px; font-size: 22px; }
  .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; background: #f6f2e9; padding: 14px; border-radius: 10px; margin: 16px 0; font-size: 13px; }
  .clause { margin: 8px 0; }
  .sigs { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-top: 40px; padding-top: 20px; border-top: 1px dashed #c0903c; font-size: 13px; }
</style>
</head>
<body>
  <h1>${ar ? template.titleAr : template.titleEn} (${template.code})</h1>
  <div class="meta">
    <div><strong>${ar ? 'المرجع:' : 'Reference:'}</strong> ${refCode || template.code}</div>
    <div><strong>${ar ? 'التاريخ:' : 'Date:'}</strong> ${new Date().toISOString().slice(0, 10)}</div>
    <div><strong>${ar ? 'الطرف الأول (المالك/العميل):' : 'First Party (Owner/Client):'}</strong> ${ownerName || '__________________'}</div>
    <div><strong>${ar ? 'التواصل:' : 'Contact:'}</strong> ${contact || '__________________'}</div>
    <div><strong>${ar ? 'الموقع:' : 'Location:'}</strong> ${location || '__________________'}</div>
    <div><strong>${ar ? 'المساحة:' : 'Area:'}</strong> ${area || '__________________'}</div>
    <div><strong>${ar ? 'النسبة المتفق عليها:' : 'Agreed Commission:'}</strong> ${percent}%</div>
    <div><strong>${ar ? 'العمولة التقديرية:' : 'Estimated Fee:'}</strong> ${estComm} EGP</div>
  </div>
  <h3>${ar ? 'الشروط والبنود المتفق عليها:' : 'Agreed Terms & Conditions:'}</h3>
  <ol>
    ${termsList.map(t => `<li class="clause">${t}</li>`).join('')}
    ${customTerms ? `<li class="clause"><strong>${ar ? 'شروط إضافية متفق عليها:' : 'Additional Agreed Terms:'}</strong> ${customTerms}</li>` : ''}
  </ol>
  <div class="sigs">
    <div><strong>${ar ? 'توقيع الطرف الأول (المالك):' : 'First Party Signature:'}</strong><br/><br/>________________________</div>
    <div><strong>${ar ? 'توقيع الطرف الثاني (شركة بلا حدود — SiWiFy):' : 'Second Party (Belahdood — SiWiFy):'}</strong><br/><br/>________________________</div>
  </div>
</body>
</html>`;
}
