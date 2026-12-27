'use client';

import React, { useMemo, useState } from 'react';
import AdvancedHeroCarousel from '@/components/AdvancedHeroCarousel';

export type TourismLang = 'en' | 'ar' | 'zh';

export interface TourismPortalProps {
  businessId?: string;
  businessSlug?: string;
  businessName?: string;
  initialPhone?: string;
  initialWhatsapp?: string;
  initialLogoUrl?: string;
  initialLang?: TourismLang;
  domain?: string;
  initialSlides?: any[];
}

interface PillarItem {
  id: string;
  category: 'tours' | 'retreats' | 'accommodation' | 'safari' | 'dining' | 'stargazing';
  badge: Record<TourismLang, string>;
  title: Record<TourismLang, string>;
  subtitle: Record<TourismLang, string>;
  highlights: Record<TourismLang, string[]>;
  priceFrom: string;
  duration: Record<TourismLang, string>;
  image: string;
}

const DEFAULT_TOURISM_SLIDES = [
  {
    id: 'siwawe-slide-1',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1800&q=85',
    title: 'SIWAWE — Luxury Siwa Oasis Journeys',
    subtitle: 'Private 4x4 safaris, mud-brick eco-lodges, healing salt lakes & glory nights under the Sahara stars',
    caption: 'CURATED FOR GLOBAL, EUROPEAN, ARAB & CHINESE TRAVELERS',
    ctaText: 'Design Your Tailor-Made Trip',
    ctaLink: '#tailor-made',
    overlayOpacity: 0.45,
    ytCaptionsEnabled: true,
  },
  {
    id: 'siwawe-slide-2',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1542401886-65d6c61db217?auto=format&fit=crop&w=1800&q=85',
    title: 'Glory Nights Under the Sahara Stars',
    subtitle: 'Private astronomer-guided desert camps, candlelit Berber dining & tranquil oasis nights',
    caption: 'SIGNATURE STARGAZING & FINE DESERT DINING',
    ctaText: 'Explore Night Experiences',
    ctaLink: '#experiences',
    overlayOpacity: 0.48,
    ytCaptionsEnabled: true,
  },
  {
    id: 'siwawe-slide-3',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1800&q=85',
    title: 'Siwa Retreats & Luxury Eco-Lodges',
    subtitle: 'Kershef salt-brick architecture, mineral hot springs & bespoke wellness sanctuaries',
    caption: 'WELLNESS • ACCOMMODATION • PRIVATE TRANSFERS',
    ctaText: 'View Stays & Retreats',
    ctaLink: '#experiences',
    overlayOpacity: 0.42,
    ytCaptionsEnabled: true,
  },
];

const PILLARS: PillarItem[] = [
  {
    id: 'siwa-tours',
    category: 'tours',
    badge: { en: 'HERITAGE & OASIS TOURS', ar: 'جولات التراث والواحة', zh: '遗产与绿洲之旅' },
    title: {
      en: 'Private Siwa Oasis Signature Tours',
      ar: 'جولات سيوة الخاصة والمعالم التاريخية',
      zh: '锡瓦绿洲私人定制经典游',
    },
    subtitle: {
      en: 'Shali Fortress, Temple of the Oracle, Cleopatra’s Spring, Mountain of the Dead & floating Salt Lakes.',
      ar: 'قلعة شالي، معبد الوحي، عين كليوباترا، جبل الموتى، وبحيرات الملح العلاجية.',
      zh: '沙利古堡、神谕神庙、克利奥帕特拉温泉、死者之山与漂浮盐湖。',
    },
    highlights: {
      en: ['Private multilingual guide (EN / AR / ZH)', 'Sunset at Fatnas Island', '0% commission direct booking'],
      ar: ['مرشد خاص متعدد اللغات', 'غروب الشمس في جزيرة فطناس', 'حجز مباشر بدون عمولة'],
      zh: ['多语种私人向导（英/阿/中）', '法特纳斯岛绝美日落', '零佣金直订'],
    },
    priceFrom: '$180',
    duration: { en: '1–3 Days', ar: '١–٣ أيام', zh: '1–3 天' },
    image: 'https://images.unsplash.com/photo-1539768942893-daf53e448371?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'siwa-retreats',
    category: 'retreats',
    badge: { en: 'WELLNESS & RETREATS', ar: 'خلوات الاستشفاء واليوغا', zh: '疗愈与静修之旅' },
    title: {
      en: 'Siwa Healing & Desert Silence Retreats',
      ar: 'برامج الاستشفاء بالملح والرمال وخلوات الصحراء',
      zh: '锡瓦盐湖疗愈与沙漠静修营',
    },
    subtitle: {
      en: 'Holistic salt-lake therapy, sunrise dune meditation, hot mineral springs & organic oasis nutrition.',
      ar: 'استشفاء بالبحيرات المالحة، تأمل الشروق على الكثبان، عيون كبريتية دافئة، وتغذية عضوية.',
      zh: '天然盐湖漂浮疗愈、沙丘日出冥想、矿物质温泉与有机绿洲膳食。',
    },
    highlights: {
      en: ['Private retreat facilitator support', 'Salt cave & hot spring sessions', 'Custom group schedules'],
      ar: ['تنظيم كامل لمجموعات الخلوات', 'جلسات كهوف الملح والعيون الساخنة', 'جداول مخصصة للمجموعات'],
      zh: ['专属静修导师团队支持', '盐洞与天然温泉疗愈', '支持团队私人定制日程'],
    },
    priceFrom: '$690',
    duration: { en: '4–7 Days', ar: '٤–٧ أيام', zh: '4–7 天' },
    image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'siwa-accommodation',
    category: 'accommodation',
    badge: { en: 'LUXURY ECO-LODGES', ar: 'إقامات ومنتجعات فاخرة', zh: '奢华生态度假村' },
    title: {
      en: 'Kershef Eco-Lodges & Desert Glamping',
      ar: 'نزل الكرشيف البيئية ومخيمات الصحراء الفاخرة',
      zh: '克尔谢夫盐泥生态酒店与沙漠野奢营地',
    },
    subtitle: {
      en: 'Hand-carved salt-brick suites, private palm-grove villas, and candlelit desert sanctuaries.',
      ar: 'أجنحة مبنية بالكرشيف، فيلات وسط بساتين النخيل، وملاذات صحراوية مضاءة بالشموع.',
      zh: '手工盐泥砖套房、私人棕榈林别墅与烛光沙漠秘境。',
    },
    highlights: {
      en: ['VIP Cairo/Alexandria 4x4 transfers', 'Private pool & palm garden suites', 'Breakfast & sunset tea included'],
      ar: ['توصيل VIP من القاهرة والإسكندرية', 'أجنحة بمسبح خاص وحديقة نخيل', 'إفطار وشاي الغروب مشمول'],
      zh: ['开罗/亚历山大VIP专车接送', '私人泳池与棕榈花园套房', '含早餐及日落茶歇'],
    },
    priceFrom: '$240',
    duration: { en: 'Per Night', ar: 'لليلة الواحدة', zh: '每晚' },
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'siwa-safari',
    category: 'safari',
    badge: { en: '4X4 GREAT SAND SEA', ar: 'سفاري بحر الرمال الأعظم', zh: '大沙海四驱越野' },
    title: {
      en: 'Great Sand Sea 4x4 Safari & Springs',
      ar: 'مغامرات الدفع الرباعي وبئر واحد والينابيع',
      zh: '大沙海四驱冲沙与冷热双泉探险',
    },
    subtitle: {
      en: 'Experienced desert drivers, towering golden dunes, sandboarding, fossils & Bir Wahed hot/cold springs.',
      ar: 'سائقو صحراء محترفون، كثبان ذهبية شاهقة، تزلج على الرمال، ومياه بئر واحد الدافئة والباردة.',
      zh: '资深沙漠向导驾驶、金色沙丘冲沙、滑沙、古生物化石与冷热双泉。',
    },
    highlights: {
      en: ['Toyota Land Cruiser 4x4 fleet', 'Freshly prepared desert BBQ', 'Full safety & satellite gear'],
      ar: ['أسطول تويوتا لاند كروزر حديث', 'غداء باربكيو طازج في الصحراء', 'تجهيزات سلامة واتصال كاملة'],
      zh: '丰田陆地巡洋舰豪华越野车队 · 现烤沙漠烧烤 · 全套安全通讯装备'.split(' · '),
    },
    priceFrom: '$160',
    duration: { en: 'Full Day', ar: 'يوم كامل', zh: '全天' },
    image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'siwa-dining',
    category: 'dining',
    badge: { en: 'BEST OASIS DINING', ar: 'أرقى تجارب الطعام السيوي', zh: '锡瓦顶级绿洲美食' },
    title: {
      en: 'Best Siwan Dining & Private Oasis Feasts',
      ar: 'أفضل مطاعم سيوة والولائم السيوية الخاصة',
      zh: '锡瓦特色私密绿洲晚宴与地道美食',
    },
    subtitle: {
      en: 'Slow-cooked Abroum lamb, clay-pot tagines, cold-pressed olive oil & royal Siwan dates under palm trees.',
      ar: 'لحم أبروم المطهو على نار هادئة، طواجن الفخار، زيت زيتون بكر، وتمور سيوة الملكية تحت النخيل.',
      zh: '传统土锅慢炖羊肉、冷榨特级橄榄油与皇家锡瓦椰枣树下晚宴。',
    },
    highlights: {
      en: ['Private chef & lantern-lit tables', 'Vegetarian & Halal gourmet menus', 'Organic farm-to-table produce'],
      ar: ['شيف خاص وطاولات مضاءة بالفوانيس', 'قوائم حلال ونباتية فاخرة', 'منتجات عضوية من مزارع سيوة'],
      zh: ['私厨定制与灯笼烛光餐桌', '清真与素食精致菜单', '绿洲农场直采有机食材'],
    },
    priceFrom: '$75',
    duration: { en: 'Evening', ar: 'أمسية خاصة', zh: '晚宴时段' },
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'siwa-stargazing',
    category: 'stargazing',
    badge: { en: 'GLORY NIGHTS UNDER STARS', ar: 'ليالي المجد تحت النجوم', zh: '星空璀璨沙漠之夜' },
    title: {
      en: 'Glory Nights Under the Sahara Stars',
      ar: 'ليالي سيوة الساحرة تحت مجرة درب التبانة',
      zh: '撒哈拉银河星空奢华露营之夜',
    },
    subtitle: {
      en: 'Zero light pollution, deep-sky telescope viewing, acoustic Berber music & luxury heated desert tents.',
      ar: 'سماء صافية بلا تلوث ضوئي، تلسكوب فلكي، موسيقى سيوية حول النار، وخيام فاخرة مجهزة.',
      zh: '零光污染银河夜空、天文望远镜观星、传统柏柏尔篝火音乐与奢华暖帐。',
    },
    highlights: {
      en: ['Professional astronomical telescope', 'Private bonfire & mint tea ritual', 'Overnight luxury camp option'],
      ar: ['تلسكوب فلكي احترافي', 'جلسة نار وشاي بالنعناع السيوي', 'إمكانية المبيت في مخيم فاخر'],
      zh: ['专业深空天文望远镜', '私人篝火与薄荷茶仪式', '可选过夜奢华星空营地'],
    },
    priceFrom: '$140',
    duration: { en: 'Night / Overnight', ar: 'سهرة / مبيت', zh: '夜间 / 过夜' },
    image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
  },
];

const COPY: Record<TourismLang, {
  tagline: string;
  navExperiences: string;
  navTailorMade: string;
  navContact: string;
  callNow: string;
  whatsappConcierge: string;
  filterAll: string;
  experiencesTitle: string;
  experiencesLead: string;
  bookPillar: string;
  tailorTitle: string;
  tailorLead: string;
  nameLabel: string;
  contactLabel: string;
  daysLabel: string;
  guestsLabel: string;
  interestsLabel: string;
  notesLabel: string;
  submitBtn: string;
  submitting: string;
  successMsg: string;
  footerDashboard: string;
}> = {
  en: {
    tagline: 'Bespoke Siwa Oasis Tours, Retreats, Luxury Stays, Dining & Glory Nights',
    navExperiences: 'Experiences',
    navTailorMade: 'Tailor-Made',
    navContact: 'Concierge',
    callNow: 'Direct Call',
    whatsappConcierge: 'WhatsApp VIP',
    filterAll: 'All Services',
    experiencesTitle: 'Curated Siwa Oasis Experiences',
    experiencesLead: 'Crafted for discerning travelers from Europe, China, and the Arab world — direct local execution with luxury hospitality.',
    bookPillar: 'Request This Experience',
    tailorTitle: 'Tailor-Made Siwa Journey Builder',
    tailorLead: 'Select your preferred experiences and send directly to our Siwa luxury concierge team.',
    nameLabel: 'Full Name',
    contactLabel: 'WhatsApp / WeChat / Email',
    daysLabel: 'Duration (Days)',
    guestsLabel: 'Guests',
    interestsLabel: 'Selected Experiences',
    notesLabel: 'Special Requests (Hotel tier, dietary, language guide)',
    submitBtn: 'Send Tailor-Made Request',
    submitting: 'Sending...',
    successMsg: 'Your tailor-made Siwa itinerary request has been received. Our concierge will reply shortly.',
    footerDashboard: 'Company Dashboard',
  },
  ar: {
    tagline: 'جولات سيوة الفاخرة، الخلوات العلاجية، الإقامات البيئية، أرقى المطاعم، وليالي النجوم',
    navExperiences: 'التجارب والخدمات',
    navTailorMade: 'صمّم رحلتك',
    navContact: 'الكونسيرج',
    callNow: 'اتصال مباشر',
    whatsappConcierge: 'واتساب VIP',
    filterAll: 'جميع الخدمات',
    experiencesTitle: 'تجارب واحة سيوة المختارة',
    experiencesLead: 'مصممة للمسافرين من العالم العربي وأوروبا والصين — تنفيذ محلي مباشر بأعلى معايير الضيافة الفاخرة.',
    bookPillar: 'اطلب هذه التجربة',
    tailorTitle: 'مصمم الرحلات الخاصة في سيوة',
    tailorLead: 'اختر التجارب المفضلة لديك وأرسل طلبك مباشرة إلى فريق الكونسيرج في سيوة.',
    nameLabel: 'الاسم الكامل',
    contactLabel: 'رقم الواتساب أو البريد الإلكتروني',
    daysLabel: 'عدد الأيام',
    guestsLabel: 'عدد الضيوف',
    interestsLabel: 'التجارب المختارة',
    notesLabel: 'ملاحظات خاصة (مستوى الإقامة، الطعام، لغة المرشد)',
    submitBtn: 'إرسال طلب الرحلة الخاصة',
    submitting: 'جاري الإرسال...',
    successMsg: 'تم استلام طلب رحلتك الخاصة في سيوة بنجاح، وسيتواصل معك فريقنا فوراً.',
    footerDashboard: 'لوحة تحكم الشركة',
  },
  zh: {
    tagline: '锡瓦绿洲奢华私人定制游、盐湖疗愈静修、生态度假村、私密美食与璀璨星空之夜',
    navExperiences: '精选体验',
    navTailorMade: '私人定制',
    navContact: '礼宾服务',
    callNow: '直接致电',
    whatsappConcierge: 'WhatsApp 礼宾',
    filterAll: '全部服务',
    experiencesTitle: '锡瓦绿洲甄选奢华体验',
    experiencesLead: '专为中国、欧洲及阿拉伯高端旅行者打造 — 当地直营执行，零中间商，尊享沙漠绿洲礼遇。',
    bookPillar: '预订此体验',
    tailorTitle: '锡瓦私人定制行程规划器',
    tailorLead: '选择您感兴趣的体验项目，直接发送至我们的锡瓦专属礼宾团队。',
    nameLabel: '您的姓名',
    contactLabel: 'WhatsApp / 微信 / 邮箱',
    daysLabel: '行程天数',
    guestsLabel: '出行人数',
    interestsLabel: '已选体验项目',
    notesLabel: '特殊需求（酒店等级、饮食偏好、中文/英文向导）',
    submitBtn: '提交私人定制需求',
    submitting: '提交中...',
    successMsg: '我们已收到您的锡瓦私人定制需求，专属礼宾顾问将尽快与您联系。',
    footerDashboard: '企业管理后台',
  },
};

export default function TourismPortalClient({
  businessId,
  businessName = 'SIWAWE',
  initialPhone = '+201000000000',
  initialWhatsapp = '201000000000',
  initialLogoUrl,
  initialLang = 'en',
  initialSlides,
}: TourismPortalProps) {
  const [lang, setLang] = useState<TourismLang>(initialLang);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['siwa-tours', 'siwa-stargazing']);
  const [guestName, setGuestName] = useState('');
  const [guestContact, setGuestContact] = useState('');
  const [days, setDays] = useState('4');
  const [guests, setGuests] = useState('2');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState('');

  const c = COPY[lang];
  const isRtl = lang === 'ar';
  const slides = useMemo(
    () => (Array.isArray(initialSlides) && initialSlides.length > 0 ? initialSlides : DEFAULT_TOURISM_SLIDES),
    [initialSlides]
  );

  const visiblePillars = useMemo(
    () => (activeCategory === 'all' ? PILLARS : PILLARS.filter((p) => p.category === activeCategory)),
    [activeCategory]
  );

  const toggleInterest = (id: string) => {
    setSelectedInterests((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSelectPillar = (id: string) => {
    if (!selectedInterests.includes(id)) {
      setSelectedInterests((prev) => [...prev, id]);
    }
    const el = document.getElementById('tailor-made');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const cleanWa = (initialWhatsapp || initialPhone).replace(/[^\d]/g, '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmittedMsg('');
    const chosenTitles = PILLARS.filter((p) => selectedInterests.includes(p.id)).map((p) => p.title[lang]).join(', ');
    try {
      await fetch('/api/journeys/custom-dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: businessId || 'siwawe-tourism-template',
          visitorName: guestName,
          visitorPhone: guestContact,
          days: Number(days) || 4,
          guests: Number(guests) || 2,
          interests: chosenTitles,
          notes,
          language: lang,
          source: 'siwawe-tourism-template',
        }),
      }).catch(() => null);
      setSubmittedMsg(c.successMsg);
      if (cleanWa) {
        const waText = encodeURIComponent(
          `${businessName} (${lang.toUpperCase()}) — ${guestName} | ${guests} guests, ${days} days | ${chosenTitles} | ${notes}`
        );
        window.open(`https://wa.me/${cleanWa}?text=${waText}`, '_blank', 'noopener,noreferrer');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} style={{ minHeight: '100vh', background: '#070b14', color: '#f8fafc', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* LUXURY HEADER */}
      <header style={{ position: 'sticky', top: 0, zIndex: 60, background: 'rgba(7, 11, 20, 0.92)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(212, 175, 55, 0.25)', padding: '0.85rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {initialLogoUrl ? (
            <img src={initialLogoUrl} alt={businessName} style={{ height: 38, width: 'auto', objectFit: 'contain', borderRadius: 6 }} />
          ) : (
            <span style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, #D4AF37, #F5E6AD)', color: '#070b14', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>✦</span>
          )}
          <div>
            <div style={{ fontWeight: 900, letterSpacing: '2px', fontSize: '1.05rem', color: '#F5E6AD' }}>{businessName}</div>
            <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>SIWA OASIS • LUXURY TOURISM</div>
          </div>
        </div>

        <nav style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <a href="#experiences" style={{ color: '#e2e8f0', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600 }}>{c.navExperiences}</a>
          <a href="#tailor-made" style={{ color: '#e2e8f0', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600 }}>{c.navTailorMade}</a>
          <div style={{ display: 'inline-flex', border: '1px solid rgba(212,175,55,0.4)', borderRadius: 999, padding: 2, gap: 2 }}>
            {(['en', 'ar', 'zh'] as TourismLang[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                style={{
                  border: 'none',
                  cursor: 'pointer',
                  padding: '0.3rem 0.65rem',
                  borderRadius: 999,
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  background: lang === code ? '#D4AF37' : 'transparent',
                  color: lang === code ? '#070b14' : '#e2e8f0',
                }}
              >
                {code === 'en' ? 'EN' : code === 'ar' ? 'عربي' : '中文'}
              </button>
            ))}
          </div>
          {initialPhone && (
            <a href={`tel:${initialPhone.replace(/[^\d+]/g, '')}`} style={{ padding: '0.45rem 0.85rem', borderRadius: 999, border: '1px solid rgba(212,175,55,0.45)', color: '#F5E6AD', textDecoration: 'none', fontSize: '0.78rem', fontWeight: 700 }}>
              {c.callNow}
            </a>
          )}
          {cleanWa && (
            <a href={`https://wa.me/${cleanWa}`} target="_blank" rel="noopener noreferrer" style={{ padding: '0.45rem 0.9rem', borderRadius: 999, background: '#D4AF37', color: '#070b14', textDecoration: 'none', fontSize: '0.78rem', fontWeight: 800 }}>
              {c.whatsappConcierge}
            </a>
          )}
        </nav>
      </header>

      {/* HERO CAROUSEL (Uses platform AdvancedHeroCarousel with YouTube CC/Translation & Audio) */}
      <section style={{ position: 'relative' }}>
        <AdvancedHeroCarousel
          slides={slides}
          height="74vh"
        />
      </section>

      {/* TAGLINE STRIP */}
      <section style={{ padding: '1.75rem 1.5rem', textAlign: 'center', borderBottom: '1px solid rgba(212,175,55,0.16)', background: 'linear-gradient(180deg, #0b1220 0%, #070b14 100%)' }}>
        <p style={{ maxWidth: 880, margin: '0 auto', fontSize: 'clamp(1rem, 2vw, 1.25rem)', color: '#F5E6AD', fontWeight: 600, lineHeight: 1.7 }}>
          {c.tagline}
        </p>
      </section>

      {/* EXPERIENCES GRID */}
      <section id="experiences" style={{ maxWidth: 1240, margin: '0 auto', padding: '3.5rem 1.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)', fontWeight: 900, color: '#fff', marginBottom: '0.6rem' }}>{c.experiencesTitle}</h2>
          <p style={{ color: '#94a3b8', maxWidth: 720, margin: '0 auto', lineHeight: 1.7 }}>{c.experiencesLead}</p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2.25rem' }}>
          {[
            { id: 'all', label: c.filterAll },
            { id: 'tours', label: PILLARS[0].badge[lang] },
            { id: 'retreats', label: PILLARS[1].badge[lang] },
            { id: 'accommodation', label: PILLARS[2].badge[lang] },
            { id: 'safari', label: PILLARS[3].badge[lang] },
            { id: 'dining', label: PILLARS[4].badge[lang] },
            { id: 'stargazing', label: PILLARS[5].badge[lang] },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCategory(tab.id)}
              style={{
                cursor: 'pointer',
                padding: '0.5rem 1rem',
                borderRadius: 999,
                border: '1px solid rgba(212,175,55,0.35)',
                background: activeCategory === tab.id ? '#D4AF37' : 'rgba(255,255,255,0.04)',
                color: activeCategory === tab.id ? '#070b14' : '#e2e8f0',
                fontWeight: 700,
                fontSize: '0.8rem',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '1.5rem' }}>
          {visiblePillars.map((item) => (
            <article key={item.id} style={{ background: '#0f172a', border: '1px solid rgba(212,175,55,0.22)', borderRadius: 18, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ position: 'relative', height: 210, overflow: 'hidden' }}>
                <img src={item.image} alt={item.title[lang]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <span style={{ position: 'absolute', top: 12, insetInlineStart: 12, background: 'rgba(7,11,20,0.85)', color: '#F5E6AD', padding: '0.3rem 0.7rem', borderRadius: 999, fontSize: '0.7rem', fontWeight: 800, border: '1px solid rgba(212,175,55,0.4)' }}>
                  {item.badge[lang]}
                </span>
              </div>
              <div style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', flex: 1, gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>{item.title[lang]}</h3>
                  <span style={{ color: '#D4AF37', fontWeight: 900, fontSize: '0.95rem', whiteSpace: 'nowrap' }}>{item.priceFrom}+</span>
                </div>
                <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.88rem', lineHeight: 1.65 }}>{item.subtitle[lang]}</p>
                <ul style={{ margin: 0, paddingInlineStart: '1.15rem', color: '#94a3b8', fontSize: '0.82rem', lineHeight: 1.7 }}>
                  {item.highlights[lang].map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
                <div style={{ marginTop: 'auto', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{item.duration[lang]}</span>
                  <button
                    type="button"
                    onClick={() => handleSelectPillar(item.id)}
                    style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #D4AF37, #b58d1f)', color: '#070b14', border: 'none', padding: '0.55rem 1.05rem', borderRadius: 10, fontWeight: 800, fontSize: '0.82rem' }}
                  >
                    {c.bookPillar}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* TAILOR-MADE JOURNEY BUILDER */}
      <section id="tailor-made" style={{ maxWidth: 920, margin: '0 auto 4rem', padding: '2.5rem 1.5rem', background: '#0f172a', borderRadius: 22, border: '1px solid rgba(212,175,55,0.28)' }}>
        <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.65rem', fontWeight: 900, color: '#F5E6AD' }}>{c.tailorTitle}</h2>
        <p style={{ margin: '0 0 1.5rem', color: '#cbd5e1', fontSize: '0.92rem' }}>{c.tailorLead}</p>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.82rem', fontWeight: 700 }}>
              {c.nameLabel}
              <input required value={guestName} onChange={(e) => setGuestName(e.target.value)} style={{ padding: '0.7rem', borderRadius: 10, border: '1px solid rgba(255,255,255,0.18)', background: '#070b14', color: '#fff' }} />
            </label>
            <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.82rem', fontWeight: 700 }}>
              {c.contactLabel}
              <input required value={guestContact} onChange={(e) => setGuestContact(e.target.value)} style={{ padding: '0.7rem', borderRadius: 10, border: '1px solid rgba(255,255,255,0.18)', background: '#070b14', color: '#fff' }} />
            </label>
            <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.82rem', fontWeight: 700 }}>
              {c.daysLabel}
              <input type="number" min={1} max={30} value={days} onChange={(e) => setDays(e.target.value)} style={{ padding: '0.7rem', borderRadius: 10, border: '1px solid rgba(255,255,255,0.18)', background: '#070b14', color: '#fff' }} />
            </label>
            <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.82rem', fontWeight: 700 }}>
              {c.guestsLabel}
              <input type="number" min={1} max={60} value={guests} onChange={(e) => setGuests(e.target.value)} style={{ padding: '0.7rem', borderRadius: 10, border: '1px solid rgba(255,255,255,0.18)', background: '#070b14', color: '#fff' }} />
            </label>
          </div>

          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.5rem' }}>{c.interestsLabel}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {PILLARS.map((p) => {
                const on = selectedInterests.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleInterest(p.id)}
                    style={{
                      cursor: 'pointer',
                      padding: '0.45rem 0.85rem',
                      borderRadius: 999,
                      border: '1px solid rgba(212,175,55,0.45)',
                      background: on ? 'rgba(212,175,55,0.22)' : 'transparent',
                      color: on ? '#F5E6AD' : '#94a3b8',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                    }}
                  >
                    {on ? '✓ ' : ''}{p.title[lang]}
                  </button>
                );
              })}
            </div>
          </div>

          <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.82rem', fontWeight: 700 }}>
            {c.notesLabel}
            <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} style={{ padding: '0.7rem', borderRadius: 10, border: '1px solid rgba(255,255,255,0.18)', background: '#070b14', color: '#fff', resize: 'vertical' }} />
          </label>

          {submittedMsg && <div style={{ padding: '0.85rem', borderRadius: 10, background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', color: '#6ee7b7', fontSize: '0.88rem' }}>{submittedMsg}</div>}

          <button type="submit" disabled={submitting} style={{ cursor: 'pointer', background: '#D4AF37', color: '#070b14', border: 'none', padding: '0.85rem 1.5rem', borderRadius: 12, fontWeight: 900, fontSize: '0.95rem', justifySelf: 'start' }}>
            {submitting ? c.submitting : c.submitBtn}
          </button>
        </form>
      </section>

      {/* FOOTER WITH DASHBOARD ACCESS */}
      <footer style={{ borderTop: '1px solid rgba(212,175,55,0.22)', padding: '1.75rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', maxWidth: 1240, margin: '0 auto', color: '#94a3b8', fontSize: '0.82rem' }}>
        <span>{businessName} • Siwa Oasis Luxury Tourism, Retreats & Stargazing</span>
        <a href="/vendor" style={{ color: '#F5E6AD', textDecoration: 'none', fontWeight: 700, padding: '0.45rem 0.9rem', borderRadius: 999, border: '1px solid rgba(212,175,55,0.35)' }}>
          {c.footerDashboard}
        </a>
      </footer>
    </div>
  );
}
