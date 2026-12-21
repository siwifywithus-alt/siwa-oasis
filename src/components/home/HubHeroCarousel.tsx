'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import AdvancedHeroCarousel from '@/components/AdvancedHeroCarousel';

interface HubHeroCarouselProps {
  ar: boolean;
  totalMarkets?: number;
  totalListings?: number;
}

interface HubSlideDef {
  id: string;
  type: 'image' | 'youtube';
  mediaUrl: string;
  animation: 'fade' | 'zoom' | 'slide' | 'kenburns';
  overlayOpacity: number;
  ctaLink: string;
  ar: { caption: string; title: string; subtitle: string; ctaText: string };
  en: { caption: string; title: string; subtitle: string; ctaText: string };
}

const HUB_SLIDES: HubSlideDef[] = [
  {
    id: 'hub-agriculture',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1600&auto=format&fit=crop',
    animation: 'kenburns',
    overlayOpacity: 0.48,
    ctaLink: '/belahdood',
    ar: {
      caption: 'الزراعة والاستثمار • بلا حدود',
      title: 'البذور والتربة والمياه — العملة الحقيقية الجديدة',
      subtitle: 'أصول ومزارع موثقة في واحة سيوة مع بوابة دخول محمية (OTK)، محاكي استثمار تفاعلي، وغرفة عقد خاصة.',
      ctaText: 'استكشف بلا حدود (belahdood)',
    },
    en: {
      caption: 'Agriculture & Investment • Belahdood',
      title: 'Seeds, Soil & Water — The New Real Currency',
      subtitle: 'Verified farms and agricultural land in Siwa Oasis with OTK-protected access, an interactive investment simulator, and a private contract room.',
      ctaText: 'Explore Belahdood',
    },
  },
  {
    id: 'hub-properties',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1600&auto=format&fit=crop',
    animation: 'zoom',
    overlayOpacity: 0.48,
    ctaLink: '/properties',
    ar: {
      caption: 'العقارات والمشروعات',
      title: 'كمبوندات وفيلات وشاليهات في أبرز وجهات مصر',
      subtitle: 'قارن الأسعار وخطط السداد والمطورين العقاريين في العلمين الجديدة، رأس الحكمة، القاهرة الجديدة، وزايد.',
      ctaText: 'تصفح العقارات والمشروعات',
    },
    en: {
      caption: 'Properties & Developments',
      title: 'Compounds, Villas & Chalets Across Egypt',
      subtitle: 'Compare prices, payment plans, and top developers across El Alamein, Ras El Hekma, New Cairo, and Sheikh Zayed.',
      ctaText: 'Browse Properties',
    },
  },
  {
    id: 'hub-tourism',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?q=80&w=1600&auto=format&fit=crop',
    animation: 'fade',
    overlayOpacity: 0.46,
    ctaLink: '/tourism',
    ar: {
      caption: 'السياحة والإقامة',
      title: 'نزل بيئية، فنادق، ومخيمات صحراوية بدون عمولة',
      subtitle: 'تواصل مباشر عبر واتساب مع أصحاب الفنادق والنزل البيئية المبنية بالكرشيف والمنتجعات السياحية.',
      ctaText: 'اكتشف السياحة والإقامة',
    },
    en: {
      caption: 'Tourism & Stays',
      title: 'Eco-Lodges, Hotels & Desert Camps — 0% Commission',
      subtitle: 'Book directly on WhatsApp with owners of traditional eco-lodges, boutique hotels, and coastal resorts.',
      ctaText: 'Explore Tourism & Stays',
    },
  },
  {
    id: 'hub-safari',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?q=80&w=1600&auto=format&fit=crop',
    animation: 'kenburns',
    overlayOpacity: 0.48,
    ctaLink: '/activities',
    ar: {
      caption: 'السفاري والتجارب',
      title: 'رحلات دفع رباعي وبحيرات الملح ومغامرات الصحراء',
      subtitle: 'استكشف بحر الرمال الأعظم وجولات التراث التاريخي ومراقبة النجوم مع منظمين محليين موثقين.',
      ctaText: 'استكشف الرحلات والتجارب',
    },
    en: {
      caption: 'Safaris & Experiences',
      title: '4x4 Desert Safaris, Salt Lakes & Heritage Tours',
      subtitle: 'Discover the Great Sand Sea, crystal salt lakes, and stargazing expeditions with trusted local operators.',
      ctaText: 'Explore Experiences',
    },
  },
  {
    id: 'hub-transport',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=1600&auto=format&fit=crop',
    animation: 'zoom',
    overlayOpacity: 0.48,
    ctaLink: '/transportation',
    ar: {
      caption: 'النقل واللوجستيات',
      title: 'تحويلات خاصة، نقل دفع رباعي، وشحن للمشروعات',
      subtitle: 'حلول تنقل مريحة بين القاهرة والإسكندرية ومرسى مطروح وسيوة، مع خدمات لوجستية وشحن بضائع.',
      ctaText: 'خدمات النقل واللوجستيات',
    },
    en: {
      caption: 'Transport & Logistics',
      title: 'Private Transfers, 4x4 Mobility & Freight Logistics',
      subtitle: 'Reliable intercity transfers, oasis 4x4 rides, and freight logistics connecting markets and ports.',
      ctaText: 'Explore Transport',
    },
  },
  {
    id: 'hub-wellness',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=1600&auto=format&fit=crop',
    animation: 'fade',
    overlayOpacity: 0.46,
    ctaLink: '/siwa-retreats',
    ar: {
      caption: 'الصحة والعافية والخلوات',
      title: 'الحمام الرملي، كهوف الملح، والعيون الساخنة',
      subtitle: 'برامج استشفاء وخلوات هادئة وسط الطبيعة وبساتين النخيل والزيتون.',
      ctaText: 'برامج العافية والخلوات',
    },
    en: {
      caption: 'Wellness & Retreats',
      title: 'Sand Baths, Salt Therapy & Natural Hot Springs',
      subtitle: 'Rejuvenating retreats and therapeutic experiences surrounded by palm groves and desert stillness.',
      ctaText: 'Explore Retreats',
    },
  },
  {
    id: 'hub-dining',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=1600&auto=format&fit=crop',
    animation: 'kenburns',
    overlayOpacity: 0.48,
    ctaLink: '/restaurants',
    ar: {
      caption: 'الطعام والمشروبات',
      title: 'المطبخ السيوي الأصيل ومن المزرعة إلى المائدة',
      subtitle: 'مطاعم ومقاهي ومخابز تقدم أطباقاً محلية من زيتون وتمور وأعشاب عضوية طازجة.',
      ctaText: 'اكتشف المطاعم والكافيهات',
    },
    en: {
      caption: 'Food & Dining',
      title: 'Authentic Siwan Kitchen & Farm-to-Table Dining',
      subtitle: 'Local restaurants, cafes, and bakeries celebrating organic olives, dates, and desert herbs.',
      ctaText: 'Explore Dining',
    },
  },
  {
    id: 'hub-crafts',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?q=80&w=1600&auto=format&fit=crop',
    animation: 'zoom',
    overlayOpacity: 0.48,
    ctaLink: '/siwa-craft',
    ar: {
      caption: 'التجارة والحرف والإنتاج',
      title: 'منتجات سيوة الطبيعية، التمور، الزيوت، والحرف اليدوية',
      subtitle: 'معاصر زيتون، مصانع تمور وأعشاب طبية، وحرف تراثية عالية الجودة للتصدير والسوق المحلي.',
      ctaText: 'تصفح المنتجات والحرف',
    },
    en: {
      caption: 'Trade, Crafts & Production',
      title: 'Natural Dates, Olive Oil & Artisan Crafts',
      subtitle: 'Olive mills, organic herbal factories, and authentic heritage crafts built for local and export markets.',
      ctaText: 'Explore Crafts & Products',
    },
  },
  {
    id: 'hub-minisite',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1600&auto=format&fit=crop',
    animation: 'fade',
    overlayOpacity: 0.52,
    ctaLink: '/vendor/login',
    ar: {
      caption: 'منصة الأعمال والشركاء',
      title: 'أنشئ موقعك المصغّر مع رابط خاص ودومين مستقل',
      subtitle: 'كاروسيل فيديو وصور، مدونة، كتالوج خدمات، ولوحة تحكم متكاملة على siwify.com/<slug> أو دومينك الخاص.',
      ctaText: 'ابدأ موقعك المصغّر الآن',
    },
    en: {
      caption: 'Partner & Business Platform',
      title: 'Launch Your Own Minisite & Custom Domain',
      subtitle: 'Get a full carousel, blog, services catalog, and CPanel at siwify.com/<slug> or connect your own custom domain.',
      ctaText: 'Launch Your Minisite',
    },
  },
];

export default function HubHeroCarousel({ ar, totalMarkets = 0, totalListings = 0 }: HubHeroCarouselProps) {
  const slides = useMemo(
    () =>
      HUB_SLIDES.map((s) => {
        const copy = ar ? s.ar : s.en;
        return {
          id: s.id,
          type: s.type,
          mediaUrl: s.mediaUrl,
          title: copy.title,
          subtitle: copy.subtitle,
          caption: copy.caption,
          ctaText: copy.ctaText,
          ctaLink: s.ctaLink,
          animation: s.animation,
          overlayOpacity: s.overlayOpacity,
        };
      }),
    [ar]
  );

  const quickChips = useMemo(
    () =>
      ar
        ? [
            { label: 'الزراعة والاستثمار', href: '/belahdood', accent: true },
            { label: 'العقارات', href: '/properties' },
            { label: 'السياحة والإقامة', href: '/tourism' },
            { label: 'السفاري والرحلات', href: '/activities' },
            { label: 'النقل واللوجستيات', href: '/transportation' },
            { label: 'العافية والخلوات', href: '/siwa-retreats' },
            { label: 'المطاعم', href: '/restaurants' },
            { label: 'الحرف والإنتاج', href: '/siwa-craft' },
            { label: 'خطّط رحلتك', href: '/plan' },
          ]
        : [
            { label: 'Agriculture & Invest', href: '/belahdood', accent: true },
            { label: 'Properties', href: '/properties' },
            { label: 'Tourism & Stays', href: '/tourism' },
            { label: 'Safaris & Tours', href: '/activities' },
            { label: 'Transport', href: '/transportation' },
            { label: 'Wellness & Retreats', href: '/siwa-retreats' },
            { label: 'Dining', href: '/restaurants' },
            { label: 'Crafts & Trade', href: '/siwa-craft' },
            { label: 'Plan Journey', href: '/plan' },
          ],
    [ar]
  );

  return (
    <section
      dir={ar ? 'rtl' : 'ltr'}
      style={{
        width: '100%',
        background: 'linear-gradient(180deg, #0b1116 0%, #111b15 100%)',
        paddingBottom: '1.5rem',
      }}
    >
      {/* Full-bleed Hub Hero Carousel */}
      <div style={{ width: '100%', position: 'relative' }}>
        <AdvancedHeroCarousel
          slides={slides}
          carouselName={ar ? 'بوابة SiWiFy — جميع الأنشطة والخدمات' : 'SiWiFy Hub — All Activities & Services'}
          autoPlayInterval={6500}
          showIndicators
          showArrows
          showProgress
          height="clamp(420px, 56vh, 600px)"
          blocksRtl={ar}
          blocksAr={ar}
          blocksAccent="#D4AF37"
          visualSettings={{
            titleColor: '#FFFFFF',
            contentAlign: ar ? 'right' : 'left',
            watermarkText: 'SIWIFY HUB',
          }}
        />
      </div>

      {/* Modern Service Navigation Bar + Live Hub Stats */}
      <div
        style={{
          maxWidth: 1240,
          margin: '0 auto',
          padding: '1.25rem 1rem 0',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.9rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {quickChips.map((chip) => (
              <Link
                key={chip.href}
                href={chip.href}
                style={{
                  padding: '0.45rem 0.9rem',
                  borderRadius: 999,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  textDecoration: 'none',
                  border: chip.accent ? '1px solid #D4AF37' : '1px solid rgba(255,255,255,0.16)',
                  background: chip.accent ? '#D4AF37' : 'rgba(255,255,255,0.08)',
                  color: chip.accent ? '#0f172a' : '#f8fafc',
                  transition: 'opacity 0.2s ease',
                }}
              >
                {chip.label}
              </Link>
            ))}
          </div>

          {(totalMarkets > 0 || totalListings > 0) && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                color: '#cbd5e1',
              }}
            >
              {totalMarkets > 0 && (
                <span>
                  <strong style={{ color: '#D4AF37' }}>{totalMarkets}</strong>{' '}
                  {ar ? 'وجهات نشطة' : 'active markets'}
                </span>
              )}
              {totalListings > 0 && (
                <span>
                  <strong style={{ color: '#34d399' }}>{totalListings}+</strong>{' '}
                  {ar ? 'نشاط وخدمة' : 'listings & services'}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
