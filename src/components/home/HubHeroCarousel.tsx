'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import AdvancedHeroCarousel from '@/components/AdvancedHeroCarousel';

interface HubHeroCarouselProps {
  ar: boolean;
  totalMarkets?: number;
  totalListings?: number;
  siwaOnly?: boolean;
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
    id: 'hub-tourism',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?q=80&w=1600&auto=format&fit=crop',
    animation: 'kenburns',
    overlayOpacity: 0.46,
    ctaLink: '/accommodations',
    ar: {
      caption: 'الإقامة والضيافة في سيوة • 0% عمولة',
      title: 'نزل بيئية بالكرشيف، مخيمات صحراوية، وفنادق سيوة',
      subtitle: 'تواصل مباشر عبر واتساب مع أصحاب النزل البيئية والمخيمات والمنتجعات والفلل الخاصة في قلب الواحة.',
      ctaText: 'اكتشف إقامات سيوة',
    },
    en: {
      caption: 'Siwa Stays & Hospitality • 0% Commission',
      title: 'Kershef Eco-Lodges, Desert Camps & Boutique Hotels',
      subtitle: 'Book directly on WhatsApp with owners of traditional eco-lodges, desert camps, resorts, and private pool villas in Siwa Oasis.',
      ctaText: 'Explore Siwa Stays',
    },
  },
  {
    id: 'hub-agriculture',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1600&auto=format&fit=crop',
    animation: 'zoom',
    overlayOpacity: 0.48,
    ctaLink: '/belahdood',
    ar: {
      caption: 'الزراعة والاستثمار في سيوة • بلا حدود',
      title: 'البذور والتربة والمياه — العملة الحقيقية الجديدة',
      subtitle: 'أصول ومزارع زيتون ونخيل موثقة في واحة سيوة مع بوابة دخول محمية (OTK)، محاكي استثمار، وغرفة عقد خاصة.',
      ctaText: 'استكشف بلا حدود (belahdood)',
    },
    en: {
      caption: 'Siwa Agriculture & Investment • Belahdood',
      title: 'Seeds, Soil & Water — The New Real Currency',
      subtitle: 'Verified olive and palm farms in Siwa Oasis with OTK-protected access, an interactive investment simulator, and a private contract room.',
      ctaText: 'Explore Belahdood',
    },
  },
  {
    id: 'hub-safari',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?q=80&w=1600&auto=format&fit=crop',
    animation: 'fade',
    overlayOpacity: 0.48,
    ctaLink: '/activities',
    ar: {
      caption: 'السفاري وتجارب سيوة',
      title: 'رحلات دفع رباعي، بحيرات الملح، وبحر الرمال الأعظم',
      subtitle: 'جولات التراث التاريخي، قلعة شالي، ومراقبة النجوم مع منظمين محليين موثقين في سيوة.',
      ctaText: 'استكشف رحلات سيوة',
    },
    en: {
      caption: 'Siwa Safaris & Experiences',
      title: '4x4 Desert Safaris, Salt Lakes & Great Sand Sea',
      subtitle: 'Historical tours of Shali Fortress, crystal salt lakes, and stargazing expeditions with trusted local operators.',
      ctaText: 'Explore Siwa Experiences',
    },
  },
  {
    id: 'hub-wellness',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=1600&auto=format&fit=crop',
    animation: 'kenburns',
    overlayOpacity: 0.46,
    ctaLink: '/siwa-retreats',
    ar: {
      caption: 'الاستشفاء والعافية والخلوات',
      title: 'الحمام الرملي بجبل الدكرور، كهوف الملح، والعيون الساخنة',
      subtitle: 'برامج استشفاء طبيعية وخلوات هادئة وسط بساتين النخيل والزيتون في واحة سيوة.',
      ctaText: 'برامج العافية والخلوات',
    },
    en: {
      caption: 'Siwa Wellness & Retreats',
      title: 'Sand Baths, Salt Caves & Natural Hot Springs',
      subtitle: 'Rejuvenating retreats and therapeutic experiences surrounded by palm groves and desert stillness.',
      ctaText: 'Explore Retreats',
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
      caption: 'النقل واللوجستيات في سيوة',
      title: 'تحويلات القاهرة ومرسى مطروح، دفع رباعي، وتنقلات محلية',
      subtitle: 'حلول تنقل مريحة للزوار والمستثمرين، وتوك توك ونقل دفع رباعي وشحن بضائع داخل الواحة.',
      ctaText: 'خدمات النقل في سيوة',
    },
    en: {
      caption: 'Siwa Transport & Mobility',
      title: 'Cairo & Matruh Transfers, 4x4 Rides & Local Mobility',
      subtitle: 'Reliable intercity transfers, oasis 4x4 rides, and freight logistics connecting Siwa to major cities.',
      ctaText: 'Explore Transport',
    },
  },
  {
    id: 'hub-dining',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=1600&auto=format&fit=crop',
    animation: 'fade',
    overlayOpacity: 0.48,
    ctaLink: '/restaurants',
    ar: {
      caption: 'المطبخ السيوي والطعام',
      title: 'أصالة المطبخ السيوي ومن المزرعة إلى المائدة',
      subtitle: 'مطاعم ومقاهي ومخابز تقدم أطباقاً تقليدية من زيتون وتمور وأعشاب سيوة العضوية.',
      ctaText: 'اكتشف مطاعم سيوة',
    },
    en: {
      caption: 'Siwan Kitchen & Dining',
      title: 'Authentic Siwan Kitchen & Farm-to-Table Dining',
      subtitle: 'Local restaurants, cafes, and bakeries celebrating organic Siwa olives, dates, and desert herbs.',
      ctaText: 'Explore Dining',
    },
  },
  {
    id: 'hub-crafts',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?q=80&w=1600&auto=format&fit=crop',
    animation: 'kenburns',
    overlayOpacity: 0.48,
    ctaLink: '/siwa-craft',
    ar: {
      caption: 'التجارة والحرف والإنتاج السيوي',
      title: 'معاصر الزيتون، مصانع التمور والأعشاب، والحرف اليدوية',
      subtitle: 'منتجات سيوة الطبيعية من زيت الزيتون والتمور والملح الصخري وحرف السعف للتصدير والسوق المحلي.',
      ctaText: 'تصفح منتجات سيوة',
    },
    en: {
      caption: 'Siwa Trade, Crafts & Production',
      title: 'Olive Mills, Date Factories & Artisan Crafts',
      subtitle: 'Natural Siwa olive oil, dates, rock salt, and heritage crafts built for local and export markets.',
      ctaText: 'Explore Crafts & Products',
    },
  },
  {
    id: 'hub-minisite',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1600&auto=format&fit=crop',
    animation: 'zoom',
    overlayOpacity: 0.52,
    ctaLink: '/vendor/login',
    ar: {
      caption: 'لأصحاب الأنشطة والفنادق في سيوة',
      title: 'أنشئ موقعك المصغّر على SiWiFy واجذب عملاءك مباشرة',
      subtitle: 'احصل على كاروسيل فيديو وصور، مدونة، باقات، وربط دومين خاص مع تواصل واتساب مباشر بدون عمولة.',
      ctaText: 'أضف نشاطك في سيوة الآن',
    },
    en: {
      caption: 'For Siwa Businesses & Stays',
      title: 'Launch Your Minisite on SiWiFy & Reach Clients Direct',
      subtitle: 'Get a full carousel, blog, inventory, and custom domain with 0% commission direct WhatsApp leads.',
      ctaText: 'List Your Siwa Business',
    },
  },
];

export default function HubHeroCarousel({ ar, totalListings = 0, siwaOnly = true }: HubHeroCarouselProps) {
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
            { label: 'إقامات سيوة', href: '/accommodations', accent: true },
            { label: 'الزراعة والاستثمار (بلا حدود)', href: '/belahdood' },
            { label: 'السياحة', href: '/tourism' },
            { label: 'السفاري والرحلات', href: '/activities' },
            { label: 'النقل والمواصلات', href: '/transportation' },
            { label: 'العافية والخلوات', href: '/siwa-retreats' },
            { label: 'المطاعم', href: '/restaurants' },
            { label: 'الحرف والإنتاج', href: '/siwa-craft' },
            { label: 'أضف نشاطك +', href: '/vendor/login' },
          ]
        : [
            { label: 'Siwa Stays', href: '/accommodations', accent: true },
            { label: 'Agriculture (Belahdood)', href: '/belahdood' },
            { label: 'Tourism', href: '/tourism' },
            { label: 'Safaris & Tours', href: '/activities' },
            { label: 'Transport', href: '/transportation' },
            { label: 'Wellness & Retreats', href: '/siwa-retreats' },
            { label: 'Dining', href: '/restaurants' },
            { label: 'Crafts & Trade', href: '/siwa-craft' },
            { label: '+ List Business', href: '/vendor/login' },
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
      <div style={{ width: '100%', position: 'relative' }}>
        <AdvancedHeroCarousel
          slides={slides}
          carouselName={ar ? 'بوابة واحة سيوة — جميع الأنشطة والخدمات' : 'Siwa Oasis Hub — All Activities & Services'}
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
            watermarkText: siwaOnly ? 'SIWIFY • SIWA OASIS' : 'SIWIFY HUB',
          }}
        />
      </div>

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
                }}
              >
                {chip.label}
              </Link>
            ))}
          </div>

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
            <span>
              <strong style={{ color: '#D4AF37' }}>{ar ? 'واحة سيوة' : 'Siwa Oasis'}</strong>
            </span>
            {totalListings > 0 && (
              <span>
                <strong style={{ color: '#34d399' }}>{totalListings}+</strong>{' '}
                {ar ? 'نشاط وخدمة' : 'listings & services'}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
