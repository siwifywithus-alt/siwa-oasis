'use client';

import React, { useState } from 'react';
import AdvancedHeroCarousel from '@/components/AdvancedHeroCarousel';
import type { FarmawiLang } from '@/lib/farmawi-i18n';

interface AdvisoryServicePillar {
  id: string;
  badge: string;
  title: string;
  summary: string;
  bullets: string[];
  slides: Array<{
    id: string;
    type: 'image';
    mediaUrl: string;
    caption: string;
    title: string;
    subtitle: string;
    overlayOpacity: number;
    animation: 'kenburns' | 'zoom' | 'fade';
  }>;
}

interface CopyBundle {
  eyebrow: string;
  headline: string;
  lead: string;
  articleTitle: string;
  articleBody: string[];
  pillars: Array<{ title: string; desc: string }>;
  galleryLabel: string;
  selectBtn: string;
  selectedBtn: string;
  formEyebrow: string;
  formTitle: string;
  formSub: string;
  selectedServicesLabel: string;
  namePh: string;
  contactPh: string;
  areaPh: string;
  stageLabel: string;
  stages: string[];
  slugPh: string;
  reqPh: string;
  submitBtn: string;
  submittingBtn: string;
  services: AdvisoryServicePillar[];
}

const COPY: Record<FarmawiLang, CopyBundle> = {
  ar: {
    eyebrow: 'الخدمات الاستشارية الزراعية المتكاملة — بلا حدود',
    headline: 'من فكرة شراء الأرض إلى أعلى عائد استثماري: منظومة زراعية متكاملة بعقود إشراف ملزمة',
    lead: 'في بلا حدود لا نقدم مجرد نصائح عابرة؛ نحن شريك التنفيذ والإدارة من الفحص الأولي للتربة والمياه وحتى تسويق المحصول أو بيع الأصل بأفضل سعر في السوق.',
    articleTitle: 'لماذا يختار كبار المستثمرين والمزارعون منظومة بلا حدود الاستشارية؟',
    articleBody: [
      'الاستثمار الزراعي الناجح في واحة سيوة يبدأ بقرار علمي وقانوني دقيق قبل دفع أول جنيه. لذلك صممنا في «بلا حدود» مساراً متكاملاً يبدأ باستشارات شراء الأرض وفحص التربة وملوحة المياه، ويمتد إلى تخليص كافة المستندات والتراخيص، وتوفير المعدات والعمالة المدربة، وتنفيذ خطط الإنشاء والتعمير والتفعيل والمتابعة.',
      'ولأن التخصص الدقيق يصنع الفارق، نعتمد على نخبة مهندسينا الميدانيين، ونستعين فوراً بمتخصصين خارجيين معتمدين في أي تخصص دقيق غير متوافر داخلياً، لنضمن أعلى معايير الجودة في كل مرحلة. وعند الحصاد أو الرغبة في التخارج وبيع المزرعة، نعمل على تسويق الإنتاج أو الأصل بأفضل الأسعار التنافسية، مع خضوع كل أعمال الإشراف والمتابعة لعقود رسمية مبرمة وملزمة بين بلا حدود وعملائها.',
    ],
    pillars: [
      {
        title: 'عقود إشراف ومتابعة مبرمة',
        desc: 'كل خطة إنشاء أو تشغيل أو متابعة تحكمها عقود واضحة بين بلا حدود والعميل بمؤشرات أداء وجدول زمني.',
      },
      {
        title: 'الاستعانة بأفضل المتخصصين',
        desc: 'عند الحاجة لأي خبرة نادرة (هيدرولوجيا، تحليل تربة متقدم، تصدير) نستقطب المتخصص المعتمد فوراً.',
      },
      {
        title: 'أفضل أسعار البيع والتسويق',
        desc: 'نؤمّن لك تسويق المحصول أو بيع الأرض المطوّرة بأعلى قيمة سوقية ممكنة عبر شبكة مشترين موثوقة.',
      },
    ],
    galleryLabel: 'معرض وجاليري الخدمة',
    selectBtn: 'اختر هذه الخدمة للتسجيل',
    selectedBtn: '✓ مضافة إلى طلبك',
    formEyebrow: 'شاشة الدخول والتسجيل في الخدمات الاستشارية',
    formTitle: 'سجّل طلبك وحدد الخدمات والمتطلبات الخاصة بك',
    formSub: 'اختر خدمة واحدة أو أكثر، واكتب تفاصيل الأرض أو رؤيتك وسيتواصل معك فريق بلا حدود بخطة عمل وعقد إشراف مبدئي.',
    selectedServicesLabel: 'الخدمات المختارة:',
    namePh: 'الاسم الكامل *',
    contactPh: 'رقم واتساب أو البريد الإلكتروني *',
    areaPh: 'المساحة التقديرية (بالفدان)',
    stageLabel: 'المرحلة الحالية للمشروع',
    stages: ['أبحث عن أرض للشراء', 'أمتلك أرضاً وأريد التطوير والإنشاء', 'مزرعة قائمة وتحتاج تفعيل أو إشراف', 'تسويق محصول أو بيع مزرعة بأفضل سعر'],
    slugPh: 'كود الوحدة المرتبطة (اختياري)',
    reqPh: 'اكتب متطلباتك بالتفصيل (نوع المحصول، الميزانية، توقيت البدء، الحاجة لمعدات أو عمالة أو تخليص أوراق...) *',
    submitBtn: 'تسجيل الطلب الاستشاري الآن',
    submittingBtn: 'جاري تسجيل الطلب...',
    services: [
      {
        id: 'land-acquisition',
        badge: '01 · الشراء والفحص',
        title: 'استشارات شراء الأراضي والفحص الفني والقانوني',
        summary: 'نحمي رأس مالك قبل الشراء عبر تقييم جودة التربة، عمق وملوحة المياه الجوفية، ومراجعة الحيازة والحدود.',
        bullets: [
          'معاينة ميدانية واختبارات ملوحة التربة والمياه',
          'تقييم الجدوى الاقتصادية لكل محصول ومقارنة الأسعار',
          'التفاوض للوصول إلى أفضل سعر شراء ممكن',
        ],
        slides: [
          {
            id: 'srv1-1',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1600&auto=format&fit=crop',
            caption: '01 · فحص الأراضي والتربة',
            title: 'اختيار الأرض الصالحة يضاعف عائدك لسنوات',
            subtitle: 'معاينة ميدانية وتحليل علمي للتربة والمياه قبل توقيع أي عقد شراء',
            overlayOpacity: 0.45,
            animation: 'kenburns',
          },
          {
            id: 'srv1-2',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?q=80&w=1600&auto=format&fit=crop',
            caption: '01 · الجدوى والتقييم',
            title: 'دراسات جدوى واقعية من واقع السوق السيوي',
            subtitle: 'مقارنة التكاليف والعوائد المتوقعة للزيتون والتمور والنباتات الطبية',
            overlayOpacity: 0.48,
            animation: 'zoom',
          },
        ],
      },
      {
        id: 'legal-paperwork',
        badge: '02 · المستندات والتراخيص',
        title: 'تخليص كافة المستندات والتراخيص القانونية',
        summary: 'نتولى دورة الأوراق كاملةً من مراجعة العقود والرفع المساحي وحتى ملفات التقنين وتراخيص الآبار والطاقة.',
        bullets: [
          'مراجعة العقود وتسلسل الملكية والرفع المساحي',
          'إنهاء إجراءات التراخيص والجهات المعنية بدون تعقيد',
          'صياغة عقود الشراكة والإشراف لحفظ حقوق جميع الأطراف',
        ],
        slides: [
          {
            id: 'srv2-1',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=1600&auto=format&fit=crop',
            caption: '02 · المستندات والعقود',
            title: 'تخليص المستندات بأمان قانوني كامل',
            subtitle: 'تدقيق قانوني ومساحي كامل لحماية استثمارك وتوثيق حقوقك',
            overlayOpacity: 0.48,
            animation: 'fade',
          },
          {
            id: 'srv2-2',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?q=80&w=1600&auto=format&fit=crop',
            caption: '02 · التراخيص والتقنين',
            title: 'إدارة ملفات التقنين وتراخيص المياه والطاقة',
            subtitle: 'متابعة مستمرة مع المختصين لإنجاز كافة الموافقات الرسمية',
            overlayOpacity: 0.46,
            animation: 'kenburns',
          },
        ],
      },
      {
        id: 'equipment-labor',
        badge: '03 · المعدات والعمالة',
        title: 'توفير المعدات المطلوبة والعمالة الزراعية المدربة',
        summary: 'نوفر حفر الآبار والطاقة الشمسية وشبكات الري والجرارات، مع فرق عمالة فنية مدربة ومهندسين مقيمين.',
        bullets: [
          'توريد وتركيب محطات الطاقة الشمسية وشبكات الري الحديث',
          'توفير الجرارات ومعدات الخدمة الزراعية بالتمليك أو الإيجار',
          'تعيين وإدارة عمالة مدربة متخصصة في النخيل والزيتون',
        ],
        slides: [
          {
            id: 'srv3-1',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=1600&auto=format&fit=crop',
            caption: '03 · المعدات والري الحديث',
            title: 'معدات حديثة وطاقة شمسية لتشغيل مستدام',
            subtitle: 'بنية تحتية زراعية متكاملة تقلل الهدر وتضاعف كفاءة التشغيل',
            overlayOpacity: 0.46,
            animation: 'kenburns',
          },
          {
            id: 'srv3-2',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?q=80&w=1600&auto=format&fit=crop',
            caption: '03 · العمالة المدربة',
            title: 'فرق فنية مدربة بإشراف مهندسين زراعيين',
            subtitle: 'تنفيذ دقيق لبرامج التقليم والتلقيح والتسميد والمكافحة',
            overlayOpacity: 0.46,
            animation: 'zoom',
          },
        ],
      },
      {
        id: 'plans-supervision',
        badge: '04 · الإنشاء والتفعيل والمتابعة',
        title: 'خطط الإنشاء والتعمير والتفعيل والمتابعة بعقود مبرمة',
        summary: 'نضع وننفذ خطة المرحلة الأولى والثانية بجدول زمني ملزم، مع الاستعانة بمتخصصين معتمدين وتقارير دورية.',
        bullets: [
          'مخططات الإنشاء والتعمير ومصدات الرياح وتسوية الأرض',
          'خطط التفعيل والتشغيل والري والتسميد الشهرية',
          'عقود إشراف ومتابعة رسمية وتقارير مصورة ومالية دورية',
        ],
        slides: [
          {
            id: 'srv4-1',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=1600&auto=format&fit=crop',
            caption: '04 · الإنشاء والتعمير',
            title: 'تحويل الأرض البكر إلى مزرعة منتجة وفق جدول ملزم',
            subtitle: 'تنفيذ مرحلي احترافي وتدخل فوري للمتخصصين عند أي احتياج فني',
            overlayOpacity: 0.45,
            animation: 'kenburns',
          },
          {
            id: 'srv4-2',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?q=80&w=1600&auto=format&fit=crop',
            caption: '04 · عقود المتابعة',
            title: 'إشراف ومتابعة موثقة بعقود بين بلا حدود وعملائها',
            subtitle: 'تقارير ميدانية واضحة تضمن لك راحة البال أينما كنت',
            overlayOpacity: 0.48,
            animation: 'fade',
          },
        ],
      },
      {
        id: 'seeds-sales',
        badge: '05 · البذور والشتلات وأفضل أسعار البيع',
        title: 'توفير أجود البذور والشتلات وتسويق المحاصيل بأفضل الأسعار',
        summary: 'نؤمّن شتلات نخيل الأنسجة والزيتون المعتمدة وبذور النخبة، وندير بيع المحصول أو الأصل بأعلى عائد.',
        bullets: [
          'شتلات نخيل مجدول وبرحي وسيوي وزيتون معتمدة وخالية من الآفات',
          'توريد أجود البذور والأسمدة العضوية والمخصبات',
          'تسويق المحاصيل أو بيع المزارع بأفضل الأسعار في السوق',
        ],
        slides: [
          {
            id: 'srv5-1',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=80&w=1600&auto=format&fit=crop',
            caption: '05 · أجود البذور والشتلات',
            title: 'سلالات منتقاة ومعتمدة تضمن إنتاجية عالية',
            subtitle: 'توريد مباشر من أفضل المشاتل والمعامل المعتمدة',
            overlayOpacity: 0.46,
            animation: 'zoom',
          },
          {
            id: 'srv5-2',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1600&auto=format&fit=crop',
            caption: '05 · البيع بأفضل الأسعار',
            title: 'تسويق ذكي للمحصول وللأصل الزراعي بأعلى سعر',
            subtitle: 'شبكة تجار ومصدرين ومستثمرين تضمن لك أفضل عائد عند البيع',
            overlayOpacity: 0.46,
            animation: 'kenburns',
          },
        ],
      },
    ],
  },
  en: {
    eyebrow: 'Integrated Agricultural Advisory — Belahdood',
    headline: 'From Land Selection to Peak Market Exit: Contract-Backed Agricultural Execution',
    lead: 'At Belahdood, we go beyond advice. We act as your end-to-end execution partner — from soil and legal due diligence to equipment, trained labor, certified seedlings, supervision contracts, and best-price sales.',
    articleTitle: 'Why Serious Investors & Farm Owners Choose Belahdood Integrated Advisory',
    articleBody: [
      'A profitable agricultural asset in Siwa Oasis begins with rigorous technical and legal verification before capital is committed. Belahdood delivers an end-to-end framework covering land purchase advisory, soil and water analysis, full paperwork and permit clearance, machinery and solar irrigation supply, trained field labor, and phased construction, activation, and ongoing supervision.',
      'Whenever a niche discipline is required beyond our core team, we immediately bring in vetted external domain specialists to protect quality at every step. When selling produce or exiting a developed farm, we position your asset for the best achievable market prices — with all supervision and follow-up governed by formal binding contracts between Belahdood and its clients.',
    ],
    pillars: [
      {
        title: 'Binding Supervision Contracts',
        desc: 'Every development, activation, and follow-up plan is governed by formal contracts between Belahdood and the client.',
      },
      {
        title: 'Vetted Specialist Network',
        desc: 'If any specialized expertise is not available in-house, we bring in certified external specialists immediately.',
      },
      {
        title: 'Best-Price Harvest & Asset Sales',
        desc: 'Direct access to buyers and exporters to secure the strongest pricing for crops or farm exits.',
      },
    ],
    galleryLabel: 'Service Visual Gallery',
    selectBtn: 'Select Service to Register',
    selectedBtn: '✓ Added to Your Request',
    formEyebrow: 'Advisory Service Registration & Requirements Desk',
    formTitle: 'Register for Any Service & Submit Your Requirements',
    formSub: 'Pick one or more services above or below, share your land details and goals, and receive a tailored execution plan and draft supervision contract.',
    selectedServicesLabel: 'Selected Services:',
    namePh: 'Full Name *',
    contactPh: 'WhatsApp Number or Email *',
    areaPh: 'Estimated Area (Feddans)',
    stageLabel: 'Current Project Stage',
    stages: ['Looking to buy land', 'Own land — need development & setup', 'Active farm — need activation or supervision', 'Crop marketing or farm sale at best price'],
    slugPh: 'Related Unit Slug (optional)',
    reqPh: 'Describe your requirements (crop type, budget, timeline, equipment, labor, legal paperwork, etc.) *',
    submitBtn: 'Submit Service Registration',
    submittingBtn: 'Submitting...',
    services: [
      {
        id: 'land-acquisition',
        badge: '01 · Acquisition & Due Diligence',
        title: 'Land Purchase Advisory, Soil & Legal Due Diligence',
        summary: 'Protect your capital before purchase through soil salinity testing, groundwater checks, and title verification.',
        bullets: [
          'On-site inspection with soil & water salinity testing',
          'Crop-by-crop feasibility and price benchmarking',
          'Negotiation support to secure the best entry price',
        ],
        slides: [
          {
            id: 'en-srv1-1',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1600&auto=format&fit=crop',
            caption: '01 · Land & Soil Inspection',
            title: 'Choosing the Right Land Multiplies Long-Term Yield',
            subtitle: 'Field testing of soil fertility and groundwater before any purchase commitment',
            overlayOpacity: 0.45,
            animation: 'kenburns',
          },
          {
            id: 'en-srv1-2',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?q=80&w=1600&auto=format&fit=crop',
            caption: '01 · Feasibility Modeling',
            title: 'Data-Backed Feasibility from Real Siwa Farms',
            subtitle: 'Cost and yield projections for dates, olives, and medicinal herbs',
            overlayOpacity: 0.48,
            animation: 'zoom',
          },
        ],
      },
      {
        id: 'legal-paperwork',
        badge: '02 · Paperwork & Permits',
        title: 'Full Document Clearance & Legal Structuring',
        summary: 'End-to-end handling of contracts, land surveys, legalization files, and well/solar permits.',
        bullets: [
          'Title chain audit and GPS boundary surveying',
          'Permit & regulatory clearance without delays',
          'Structured supervision & partnership contracts',
        ],
        slides: [
          {
            id: 'en-srv2-1',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=1600&auto=format&fit=crop',
            caption: '02 · Legal & Contracts',
            title: 'Complete Document Clearance & Contract Protection',
            subtitle: 'Thorough legal verification and binding supervision agreements',
            overlayOpacity: 0.48,
            animation: 'fade',
          },
          {
            id: 'en-srv2-2',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?q=80&w=1600&auto=format&fit=crop',
            caption: '02 · Permits & Licensing',
            title: 'Streamlined Regulatory & Water Permit Processing',
            subtitle: 'Coordinated follow-up with certified legal and survey specialists',
            overlayOpacity: 0.46,
            animation: 'kenburns',
          },
        ],
      },
      {
        id: 'equipment-labor',
        badge: '03 · Machinery & Workforce',
        title: 'Agricultural Equipment & Trained Field Labor',
        summary: 'Supply of wells, solar pumping, drip irrigation, machinery, and skilled palm & olive technicians.',
        bullets: [
          'Solar pumping stations and modern drip irrigation networks',
          'Tractors and heavy land-prep machinery sourcing',
          'Trained farm labor supervised by resident engineers',
        ],
        slides: [
          {
            id: 'en-srv3-1',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=1600&auto=format&fit=crop',
            caption: '03 · Equipment & Solar Irrigation',
            title: 'Modern Machinery & Clean Solar Irrigation',
            subtitle: 'Reliable farm infrastructure engineered for low operating cost',
            overlayOpacity: 0.46,
            animation: 'kenburns',
          },
          {
            id: 'en-srv3-2',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?q=80&w=1600&auto=format&fit=crop',
            caption: '03 · Trained Workforce',
            title: 'Skilled Agricultural Teams Under Engineer Oversight',
            subtitle: 'Precision pruning, pollination, fertilization, and crop protection',
            overlayOpacity: 0.46,
            animation: 'zoom',
          },
        ],
      },
      {
        id: 'plans-supervision',
        badge: '04 · Build, Activate & Supervise',
        title: 'Construction, Activation & Contracted Follow-Up Plans',
        summary: 'Phased masterplans with binding timelines, external specialists when needed, and periodic progress reports.',
        bullets: [
          'Land reclamation, windbreaks, and infrastructure rollout',
          'Activation schedules and monthly agronomy calendars',
          'Contract-backed supervision with photo & financial reporting',
        ],
        slides: [
          {
            id: 'en-srv4-1',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=1600&auto=format&fit=crop',
            caption: '04 · Reclamation & Build',
            title: 'Turning Raw Land into a Productive Asset on Schedule',
            subtitle: 'Structured execution with specialist escalation whenever required',
            overlayOpacity: 0.45,
            animation: 'kenburns',
          },
          {
            id: 'en-srv4-2',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?q=80&w=1600&auto=format&fit=crop',
            caption: '04 · Contracted Supervision',
            title: 'Formal Supervision Contracts & Transparent Reporting',
            subtitle: 'Full visibility and peace of mind wherever you are located',
            overlayOpacity: 0.48,
            animation: 'fade',
          },
        ],
      },
      {
        id: 'seeds-sales',
        badge: '05 · Seeds, Seedlings & Best-Price Sales',
        title: 'Elite Seeds, Certified Seedlings & Best-Price Marketing',
        summary: 'Source tissue-culture palms and certified olive trees, plus commercial sales support for crops or farm exits.',
        bullets: [
          'Certified Medjool, Barhi, Siwi palms & olive seedlings',
          'Top-grade seeds, organic inputs, and soil conditioners',
          'Harvest sales & farm exit positioning at best market prices',
        ],
        slides: [
          {
            id: 'en-srv5-1',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=80&w=1600&auto=format&fit=crop',
            caption: '05 · Elite Seeds & Seedlings',
            title: 'Certified Genetics for Maximum Yield & Resilience',
            subtitle: 'Direct sourcing from trusted nurseries and tissue-culture labs',
            overlayOpacity: 0.46,
            animation: 'zoom',
          },
          {
            id: 'en-srv5-2',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1600&auto=format&fit=crop',
            caption: '05 · Best-Price Exit & Sales',
            title: 'Sell Produce or Developed Farms at Peak Market Prices',
            subtitle: 'Direct buyer and exporter network maximizing your final return',
            overlayOpacity: 0.46,
            animation: 'kenburns',
          },
        ],
      },
    ],
  },
  nl: {
    eyebrow: 'Geïntegreerd Agrarisch Advies — Belahdood',
    headline: 'Van Grondaankoop tot Optimaal Rendement: Contractuele Uitvoering & Begeleiding',
    lead: 'Belahdood is uw volledige uitvoeringspartner: van bodemonderzoek en juridische documenten tot machines, opgeleid personeel, topkwaliteit zaden/zaailingen en toezicht onder formele contracten.',
    articleTitle: 'Waarom Investeerders Kiezen voor Belahdood Agrarisch Advies',
    articleBody: [
      'Winstgevende landbouw in de Siwa-oase begint met grondige technische en juridische controle vóór aankoop. Belahdood verzorgt het hele traject: aankoopadvies, vergunningen en papierwerk, machines en zonne-irrigatie, getraind personeel, en gefaseerde aanleg, activatie en opvolging.',
      'Wanneer specifieke expertise nodig is buiten ons kernteam, schakelen wij direct gecertificeerde externe specialisten in. Bij oogstverkoop of verkoop van het perceel streven wij naar de hoogste marktprijs, onder duidelijke toezichtcontracten tussen Belahdood en de klant.',
    ],
    pillars: [
      { title: 'Contractueel Toezicht', desc: 'Alle aanleg- en beheerplannen vallen onder formele contracten tussen Belahdood en de klant.' },
      { title: 'Externe Specialisten', desc: 'Indien specialistische kennis nodig is, schakelen wij direct gecertificeerde experts in.' },
      { title: 'Beste Verkoopprijzen', desc: 'Sterke marktpositie voor oogstverkoop of verkoop van ontwikkelde percelen.' },
    ],
    galleryLabel: 'Dienstengalerij',
    selectBtn: 'Selecteer voor Aanvraag',
    selectedBtn: '✓ Geselecteerd',
    formEyebrow: 'Registratie & Aanvraagformulier Adviesdiensten',
    formTitle: 'Registreer voor Diensten & Geef Uw Wensen Door',
    formSub: 'Selecteer één of meer diensten en beschrijf uw vereisten voor een voorstel en concept-toezichtcontract.',
    selectedServicesLabel: 'Geselecteerde diensten:',
    namePh: 'Volledige Naam *',
    contactPh: 'WhatsApp-nummer of E-mail *',
    areaPh: 'Geschatte oppervlakte (Feddan)',
    stageLabel: 'Huidige Projectfase',
    stages: ['Op zoek naar grond', 'Grond in bezit — aanleg nodig', 'Bestaande boerderij — activatie/toezicht', 'Oogst- of perceelverkoop tegen beste prijs'],
    slugPh: 'Gerelateerde Perceel-slug (optioneel)',
    reqPh: 'Beschrijf uw wensen en vereisten *',
    submitBtn: 'Adviesaanvraag Versturen',
    submittingBtn: 'Verzenden...',
    services: [
      {
        id: 'land-acquisition',
        badge: '01 · Aankoop & Onderzoek',
        title: 'Aankoopadvies, Bodem- & Juridische Controle',
        summary: 'Bescherm uw kapitaal met bodem-, water- en eigendomscontrole vóór aankoop.',
        bullets: ['Bodem- en waterzoutgehalte testen', 'Haalbaarheidsstudie per gewas', 'Prijsonderhandeling'],
        slides: [
          {
            id: 'nl-srv1-1',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1600&auto=format&fit=crop',
            caption: '01 · Grondonderzoek',
            title: 'De Juiste Grond Bepaalt Uw Langetermijnrendement',
            subtitle: 'Technische en juridische inspectie vóór ondertekening',
            overlayOpacity: 0.45,
            animation: 'kenburns',
          },
        ],
      },
      {
        id: 'legal-paperwork',
        badge: '02 · Documenten & Vergunningen',
        title: 'Volledige Documentafhandeling & Contracten',
        summary: 'Afhandeling van eigendomsakten, landmeting, vergunningen en toezichtcontracten.',
        bullets: ['Juridische titelcontrole', 'Water- en zonne-energievergunningen', 'Contractuele borging'],
        slides: [
          {
            id: 'nl-srv2-1',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=1600&auto=format&fit=crop',
            caption: '02 · Juridische Zekerheid',
            title: 'Complete Documentatie & Contractuele Bescherming',
            subtitle: 'Zorgeloze afhandeling van alle vereiste dossiers',
            overlayOpacity: 0.48,
            animation: 'fade',
          },
        ],
      },
      {
        id: 'equipment-labor',
        badge: '03 · Machines & Personeel',
        title: 'Landbouwmachines & Opgeleid Personeel',
        summary: 'Levering van zonne-irrigatie, tractoren en getrainde veldteams onder ingenieurstoezicht.',
        bullets: ['Zonnepompen en druppelirrigatie', 'Tractoren en grondbewerkingsmachines', 'Ervaren dadel- en olijfteams'],
        slides: [
          {
            id: 'nl-srv3-1',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=1600&auto=format&fit=crop',
            caption: '03 · Machines & Irrigatie',
            title: 'Moderne Infrastructuur & Gespecialiseerd Personeel',
            subtitle: 'Duurzame uitvoering met minimale verspilling',
            overlayOpacity: 0.46,
            animation: 'kenburns',
          },
        ],
      },
      {
        id: 'plans-supervision',
        badge: '04 · Aanleg & Opvolging',
        title: 'Aanleg-, Activatie- & Toezichtplannen op Contractbasis',
        summary: 'Gefaseerde uitvoering met externe specialisten indien nodig en periodieke rapportages.',
        bullets: ['Ontwikkelings- en bouwplannen', 'Maandelijkse teeltkalenders', 'Contractueel toezicht'],
        slides: [
          {
            id: 'nl-srv4-1',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=1600&auto=format&fit=crop',
            caption: '04 · Aanleg & Beheer',
            title: 'Van Woestijngrond naar Productief Bezit op Planning',
            subtitle: 'Volledige transparantie en contractuele zekerheid',
            overlayOpacity: 0.45,
            animation: 'kenburns',
          },
        ],
      },
      {
        id: 'seeds-sales',
        badge: '05 · Zaden, Zaailingen & Verkoop',
        title: 'Topkwaliteit Zaden, Zaailingen & Beste Verkoopprijzen',
        summary: 'Gecertificeerde dadel- en olijfzaailingen plus directe verkoopbegeleiding tegen topprijzen.',
        bullets: ['Gecertificeerde Medjool/Siwi & olijfplanten', 'Hoogwaardige zaden & voeding', 'Oogst- en perceelverkoop tegen topprijzen'],
        slides: [
          {
            id: 'nl-srv5-1',
            type: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=80&w=1600&auto=format&fit=crop',
            caption: '05 · Zaden & Verkoop',
            title: 'Gecertificeerde Planten & Maximale Verkoopwaarde',
            subtitle: 'Toegang tot betrouwbare kwekerijen en kopersnetwerken',
            overlayOpacity: 0.46,
            animation: 'zoom',
          },
        ],
      },
    ],
  },
};

export default function FarmawiAdvisoryShowcase({
  lang,
  businessId,
  defaultSlug = '',
  onSuccessRef,
}: {
  lang: FarmawiLang;
  businessId?: string;
  defaultSlug?: string;
  onSuccessRef?: (refCode: string) => void;
}) {
  const c = COPY[lang] || COPY.ar;
  const ar = lang === 'ar';

  const [selectedIds, setSelectedIds] = useState<string[]>([c.services[0].id]);
  const [clientName, setClientName] = useState('');
  const [contact, setContact] = useState('');
  const [area, setArea] = useState('');
  const [stage, setStage] = useState(c.stages[0]);
  const [unitSlug, setUnitSlug] = useState(defaultSlug);
  const [requirements, setRequirements] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function toggleService(id: string) {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id],
    );
  }

  function jumpToRegister(id: string) {
    if (!selectedIds.includes(id)) {
      setSelectedIds(prev => [...prev, id]);
    }
    const el = document.getElementById('belahdood-advisory-register');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    const selectedTitles = c.services
      .filter(s => selectedIds.includes(s.id))
      .map(s => s.title);

    const compiledVision = [
      `Services: ${selectedTitles.join(' | ') || 'General Advisory'}`,
      `Stage: ${stage}`,
      area ? `Area: ${area} Feddan` : '',
      `Requirements: ${requirements}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const res = await fetch('/api/farmawi/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId,
          requestType: 'advisory',
          clientName,
          contact,
          unitSlug,
          vision: compiledVision,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setStatusMsg({
          ok: true,
          text: ar
            ? `تم تسجيل طلبك الاستشاري بنجاح برقم مرجعي: ${data.refCode}`
            : `Your advisory registration is confirmed: ${data.refCode}`,
        });
        setRequirements('');
        onSuccessRef?.(data.refCode);
      } else {
        setStatusMsg({ ok: false, text: data.error || 'Could not submit request' });
      }
    } catch {
      setStatusMsg({ ok: false, text: ar ? 'تعذر إرسال الطلب.' : 'Network error.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="belahdood-advisory-section" className="space-y-8">
      {/* Persuasive Editorial Article */}
      <article className="bg-white rounded-3xl border border-[#E2D9C5] p-6 sm:p-9 shadow-sm space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E3F2F0] text-[#1E6B63] text-xs font-extrabold">
            {c.eyebrow}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#1C2820] leading-tight">
            {c.headline}
          </h2>
          <p className="text-sm sm:text-base text-[#1C2820]/80 leading-relaxed font-medium">
            {c.lead}
          </p>
        </div>

        <div className="rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] p-5 sm:p-6 space-y-3">
          <h3 className="font-extrabold text-lg text-[#1C2820]">{c.articleTitle}</h3>
          {c.articleBody.map((para, i) => (
            <p key={i} className="text-sm text-[#1C2820]/85 leading-relaxed">
              {para}
            </p>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {c.pillars.map((p) => (
            <div key={p.title} className="rounded-2xl bg-[#1C2820] text-white p-5 space-y-1.5 border border-[#C0903C]/40">
              <div className="text-[#E6C57B] font-extrabold text-sm">{p.title}</div>
              <p className="text-xs text-white/80 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </article>

      {/* Per-Service Gallery Carousels placed in context */}
      <div className="space-y-6">
        {c.services.map((srv) => {
          const isSelected = selectedIds.includes(srv.id);
          return (
            <div
              key={srv.id}
              className="bg-white rounded-3xl border border-[#E2D9C5] overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12"
            >
              <div className="lg:col-span-6 p-6 sm:p-7 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <span className="inline-block px-3 py-1 rounded-full bg-[#F6F2E9] border border-[#E2D9C5] text-[11px] font-extrabold text-[#1E6B63]">
                    {srv.badge}
                  </span>
                  <h3 className="text-xl font-black text-[#1C2820]">{srv.title}</h3>
                  <p className="text-sm text-[#1C2820]/80 leading-relaxed">{srv.summary}</p>
                  <ul className="space-y-1.5 text-xs text-[#1C2820]/85">
                    {srv.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <span className="text-[#1E6B63] font-black">✓</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => jumpToRegister(srv.id)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition ${
                      isSelected
                        ? 'bg-[#1E6B63] text-white'
                        : 'bg-[#1C2820] text-[#E6C57B] hover:opacity-95'
                    }`}
                  >
                    {isSelected ? c.selectedBtn : c.selectBtn}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 min-h-[280px] relative bg-[#0b1116]">
                <AdvancedHeroCarousel
                  slides={srv.slides}
                  autoPlayInterval={5500}
                  showIndicators
                  showArrows
                  showProgress
                  height="320px"
                  blocksRtl={ar}
                  blocksAr={ar}
                  visualSettings={{
                    titleSize: 1.35,
                    subtitleSize: 0.85,
                    contentAlign: ar ? 'right' : 'left',
                    contentDir: ar ? 'rtl' : 'ltr',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Integrated Service Registration & Requirements Screen */}
      <div
        id="belahdood-advisory-register"
        className="bg-gradient-to-br from-[#1C2820] via-[#131d17] to-[#0f172a] text-white rounded-3xl p-6 sm:p-9 border border-[#C0903C]/40 shadow-xl space-y-5"
      >
        <div className="space-y-1.5">
          <div className="text-xs font-extrabold text-[#E6C57B] tracking-wide">{c.formEyebrow}</div>
          <h3 className="text-xl sm:text-2xl font-black">{c.formTitle}</h3>
          <p className="text-xs sm:text-sm text-white/75">{c.formSub}</p>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold text-[#E6C57B]">{c.selectedServicesLabel}</div>
          <div className="flex flex-wrap gap-2">
            {c.services.map((srv) => {
              const active = selectedIds.includes(srv.id);
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => toggleService(srv.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                    active
                      ? 'bg-[#C0903C] text-[#1C2820] border-[#E6C57B]'
                      : 'bg-white/5 text-white/80 border-white/15 hover:bg-white/10'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {srv.title}
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <input
            required
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder={c.namePh}
            className="px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white placeholder-white/55"
          />
          <input
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder={c.contactPh}
            className="px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white placeholder-white/55"
          />
          <select
            value={stage}
            onChange={(e) => setStage(e.target.value)}
            className="px-4 py-3 rounded-xl bg-[#0f172a] border border-white/15 text-white"
          >
            {c.stages.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
          <input
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder={c.areaPh}
            className="px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white placeholder-white/55"
          />
          <input
            value={unitSlug}
            onChange={(e) => setUnitSlug(e.target.value)}
            placeholder={c.slugPh}
            className="sm:col-span-2 px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white placeholder-white/55 font-mono"
          />
          <textarea
            required
            rows={4}
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder={c.reqPh}
            className="sm:col-span-2 px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white placeholder-white/55"
          />
          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-xl bg-[#C0903C] text-[#1C2820] font-black text-sm hover:opacity-95 transition"
            >
              {submitting ? c.submittingBtn : c.submitBtn}
            </button>
            {statusMsg && (
              <div className={`text-xs font-extrabold ${statusMsg.ok ? 'text-[#86efac]' : 'text-[#fca5a5]'}`}>
                {statusMsg.text}
              </div>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
